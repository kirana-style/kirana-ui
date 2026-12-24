/**
 * json-render on Angular: the registry's own renderer on `@json-render/core`, as json-render has
 * adapters for React, Vue, Svelte and Solid but none for Angular. It does what their renderers do,
 * read from React's and Vue's (`@json-render/react`, `@json-render/vue`, 0.24):
 *
 * - `JsonRenderer` takes a spec (`{ root, elements, state }`) and a registry (a component per
 *   catalog type), keeps json-render's state in a store whose snapshot is a signal (`JsonUi`), seeded
 *   from the spec's `state` and kept as the spec streams in, and draws the root element.
 * - Each element (`kui-json-render-element`) resolves its props (`$state`, `$bindState`,
 *   `$template`, `$cond` …) and their bindings, hides itself while its `visible` condition fails,
 *   runs its `watch`, and draws its catalog component, which reads all of it with `injectElement()`
 *   and draws its children where it puts `<kui-json-render-children />`; a `repeat` draws them once
 *   per item of a state array, each in the item's scope (`$item`, `$index`, `$bindItem`).
 * - Events run json-render's actions: the built-in `setState`, `pushState`, `removeState` and
 *   `validateForm`, and the app's own through `handlers`; a field's checks run with `runValidation`.
 * - `boundProp`, `stateBinding` and `fieldValidation` are json-render's `useBoundProp`,
 *   `useStateBinding` and `useFieldValidation`; `boundValue` and `fieldChecks` the registry's own on
 *   top of them, as React's and Vue's `ui/json-render` write them; `specFromParts` builds a spec
 *   from an AI SDK message's `data-spec` parts, as `useJsonRenderMessage` does.
 *
 * What it leaves out of theirs: named slots (the catalog's components take their children alone),
 * `$computed` functions and custom directives, the `push` and `pop` navigation actions, and the
 * devtools' hooks. An action's `confirm` is asked with the browser's own dialog, where theirs draw
 * one of their own. An error in an element is Angular's to report: there is no boundary per element.
 */
import { NgComponentOutlet } from "@angular/common"
import {
  Component,
  DestroyRef,
  Injectable,
  InjectionToken,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  signal,
  untracked,
} from "@angular/core"
import type { OnChanges, Signal, Type } from "@angular/core"
import {
  SPEC_DATA_PART_TYPE,
  applySpecPatch,
  createStateStore,
  defineSchema,
  evaluateVisibility,
  executeAction,
  getByPath,
  nestedToFlat,
  resolveAction,
  resolveActionParam,
  resolveBindings,
  resolveElementProps,
  resolveRepeatItemStatePath,
  resolveRepeatStatePath,
  runValidation,
  splitRepeatVisibility,
} from "@json-render/core"
import type {
  ActionBinding,
  ActionHandler,
  PropResolutionContext,
  Spec,
  SpecDataPart,
  StateModel,
  UIElement,
  ValidationCheck,
  ValidationConfig,
  ValidationResult,
  VisibilityCondition,
} from "@json-render/core"
import { flattenToPointers } from "@json-render/core/store-utils"

/**
 * What a spec may hold and a catalog must give, json-render's React schema
 * (`@json-render/react/schema`) with the built-in actions this renderer runs: what
 * `defineCatalog(schema, …)` builds its prompt (`catalog.prompt()`) and its checks from.
 *
 * Copied from json-render, Apache License 2.0, Copyright 2025 Vercel Inc.:
 * https://github.com/vercel-labs/json-render
 */
export const schema = defineSchema(
  (s) => ({
    spec: s.object({
      root: s.string(),
      elements: s.record(
        s.object({
          type: s.ref("catalog.components"),
          props: s.propsOf("catalog.components"),
          children: s.array(s.string()),
          slots: { ...s.record(s.array(s.string())), ...s.optional() },
          on: { ...s.eventsOf("catalog.components"), ...s.optional() },
          visible: { ...s.any(), ...s.optional() },
          repeat: { ...s.any(), ...s.optional() },
          watch: { ...s.any(), ...s.optional() },
        })
      ),
      state: { ...s.record(s.any()), ...s.optional() },
    }),
    catalog: s.object({
      components: s.map({
        props: s.zod(),
        slots: s.array(s.string()),
        events: s.array(s.string()),
        description: s.string(),
        example: s.any(),
      }),
      actions: s.map({
        params: s.zod(),
        description: s.string(),
      }),
    }),
  }),
  {
    builtInActions: [
      {
        name: "setState",
        description:
          "Update a value in the state model at the given statePath. Params: { statePath: string, value: any }",
      },
      {
        name: "pushState",
        description:
          'Append an item to an array in state. Params: { statePath: string, value: any, clearStatePath?: string }. Value can contain {"$state":"/path"} refs and "$id" for auto IDs.',
      },
      {
        name: "removeState",
        description:
          "Remove an item from an array in state by index. Params: { statePath: string, index: number }",
      },
      {
        name: "validateForm",
        description:
          "Validate all registered form fields and write the result to state. Params: { statePath?: string }. Defaults to /formValidation. Result: { valid: boolean, errors: Record<string, string[]> }.",
      },
    ],
    defaultRules: [
      "CRITICAL INTEGRITY CHECK: Before outputting ANY element that references children, you MUST have already output (or will output) each child as its own element. If an element has children: ['a', 'b'], then elements 'a' and 'b' MUST exist. A missing child element causes that entire branch of the UI to be invisible.",
      "SELF-CHECK: After generating all elements, mentally walk the tree from root. Every key in every children array must resolve to a defined element. If you find a gap, output the missing element immediately.",
      'REQUIRED FIELDS: Every element MUST include a "children" array. Leaf elements (text, badges, inputs, images) use an empty array: "children": []. Omitting "children" fails validation.',
      'FILTERED LISTS: To render only the items matching a field value (kanban columns, tabbed lists, status sections), put "repeat" and a "visible" condition with $item on the same container element: {"repeat": {"statePath": "/tasks", "key": "id"}, "visible": {"$item": "status", "eq": "todo"}} renders one child per matching item. A visible condition object must use exactly one of $state, $item, $index, or $value; never combine them in one object.',
      'CRITICAL: The "visible" field goes on the ELEMENT object, NOT inside "props". Correct: {"type":"<ComponentName>","props":{},"visible":{"$state":"/tab","eq":"home"},"children":[...]}.',
      'CRITICAL: The "on" field goes on the ELEMENT object, NOT inside "props". Use on.press, on.change, on.submit etc. NEVER put action/actionParams inside props.',
      "When the user asks for a UI that displays data (e.g. blog posts, products, users), ALWAYS include a state field with realistic sample data. The state field is a top-level field on the spec (sibling of root/elements).",
      'When building repeating content backed by a state array (e.g. posts, products, items), use the "repeat" field on a container element. Example: { "type": "<ContainerComponent>", "props": {}, "repeat": { "statePath": "/posts", "key": "id" }, "children": ["post-card"] }. For a nested list stored on the enclosing item, use "repeat": { "statePath": { "$item": "comments" }, "key": "id" }. The $item statePath form is valid only inside another repeat. Replace <ContainerComponent> with an appropriate component from the AVAILABLE COMPONENTS list. Inside repeated children, use { "$item": "field" } to read a field from the current item, and { "$index": true } for the current array index. For two-way binding to an item field use { "$bindItem": "completed" }. Do NOT hardcode individual elements for each array item.',
      "Design with visual hierarchy: use container components to group content, heading components for section titles, proper spacing, and status indicators. ONLY use components from the AVAILABLE COMPONENTS list.",
      "For data-rich UIs, use multi-column layout components if available. For forms and single-column content, use vertical layout components. ONLY use components from the AVAILABLE COMPONENTS list.",
      "Always include realistic, professional-looking sample data. For blogs include 3-4 posts with varied titles, authors, dates, categories. For products include names, prices, images. Never leave data empty.",
    ],
  }
)

/** The component drawing each of a catalog's types, by its name. */
export type JsonRenderRegistry = Record<string, Type<unknown>>

/** The app's own actions, by name: what a spec's `on` runs beside the built-in ones. */
export type JsonRenderHandlers = Record<string, ActionHandler>

/** One event of an element, as a component handles it (json-render's `EventHandle`). */
export interface EventHandle {
  /** Runs the actions the spec binds to the event. */
  emit: () => void
  /** Whether a binding asks for the browser's own response to stop (a link's navigation). */
  shouldPreventDefault: boolean
  /** Whether the spec binds the event at all. */
  bound: boolean
}

/** What one of the catalog's components is given: its element's props, resolved, and its events. */
export interface JsonRenderElement<P = Record<string, unknown>> {
  /** The props, every expression resolved against the state. */
  readonly props: Signal<P>
  /** The state path each two-way prop is bound to (`{ "$bindState": "/path" }`), by prop. */
  readonly bindings: Signal<Record<string, string> | undefined>
  /** Whether the spec is still streaming in. */
  readonly loading: Signal<boolean>
  /** Runs the actions the spec binds to `event`. */
  readonly emit: (event: string) => void
  /** `event`'s handle, for a component that must know first whether to stop the browser's own. */
  readonly on: (event: string) => EventHandle
}

/** A repeated child's item: the item, its index and its state path. */
interface RepeatScope {
  item: unknown
  index: number
  basePath: string
}

type FieldState = {
  touched: boolean
  validated: boolean
  result: ValidationResult | null
}

const NO_FIELD: FieldState = { touched: false, validated: false, result: null }

/** An item's own id, for `pushState`'s `"$id"`. */
let nextId = 0
const uniqueId = () => `${Date.now()}-${++nextId}`

/** `pushState`'s value with its `{ "$state": "/path" }` read and each `"$id"` a new id. */
function deepResolve(value: unknown, get: (path: string) => unknown): unknown {
  if (value === "$id") return uniqueId()
  if (value === null || typeof value !== "object") return value
  if (Array.isArray(value)) return value.map((item) => deepResolve(item, get))
  const record = value as Record<string, unknown>
  const keys = Object.keys(record)
  if (keys.length === 1 && typeof record.$state === "string")
    return get(record.$state)
  if (keys.length === 1 && "$id" in record) return uniqueId()
  return Object.fromEntries(
    Object.entries(record).map(([key, entry]) => [key, deepResolve(entry, get)])
  )
}

/**
 * json-render's state, validation and actions for one spec: its `StateProvider`,
 * `ValidationProvider` and `ActionProvider` in one, provided by `JsonRenderer`. The state is
 * json-render's store (`createStateStore`); `state` is its snapshot as a signal, so what reads it
 * follows each change.
 */
@Injectable()
export class JsonUi {
  readonly #store = createStateStore()
  readonly #state = signal<StateModel>(this.#store.getSnapshot())
  /** The state: what a template or a `computed` reads. */
  readonly state = this.#state.asReadonly()
  /** The spec's own state as last seeded, by JSON Pointer. */
  #seeded: Record<string, unknown> = {}
  /** The app's own actions. */
  handlers: JsonRenderHandlers = {}
  readonly #fields = signal<Record<string, FieldState>>({})
  /** Each field's checks, by its state path. */
  readonly fields = this.#fields.asReadonly()
  readonly #configs = new Map<string, ValidationConfig>()

  constructor() {
    const stop = this.#store.subscribe(() =>
      this.#state.set(this.#store.getSnapshot())
    )
    inject(DestroyRef).onDestroy(stop)
  }

  readonly get = (path: string) => this.#store.get(path)
  readonly set = (path: string, value: unknown) => this.#store.set(path, value)
  readonly getSnapshot = () => this.#store.getSnapshot()

  /**
   * The spec's `state`, as it was given or as it changed since: only the values the spec itself
   * changed are written, so what the reader typed stays while the spec streams in or a reply is
   * rebuilt, as json-render's `StateProvider` keeps it.
   */
  seed(initial: StateModel | undefined) {
    if (!initial) return
    const next = Object.keys(initial).length ? flattenToPointers(initial) : {}
    const updates: Record<string, unknown> = {}
    for (const key of new Set([
      ...Object.keys(this.#seeded),
      ...Object.keys(next),
    ]))
      if (this.#seeded[key] !== next[key])
        updates[key] = key in next ? next[key] : undefined
    this.#seeded = next
    if (Object.keys(updates).length) this.#store.update(updates)
  }

  /** A field's checks, run by `validateForm`. */
  register(path: string, config: ValidationConfig) {
    this.#configs.set(path, config)
  }

  /** Runs a field's checks on the state at its path and keeps the result. */
  validate(path: string, config: ValidationConfig): ValidationResult {
    const state = this.#store.getSnapshot()
    const result = runValidation(config, {
      value: getByPath(state, path),
      stateModel: state,
    })
    this.#fields.update((fields) => ({
      ...fields,
      [path]: {
        touched: fields[path]?.touched ?? true,
        validated: true,
        result,
      },
    }))
    return result
  }

  touch(path: string) {
    this.#fields.update((fields) => ({
      ...fields,
      [path]: { ...(fields[path] ?? NO_FIELD), touched: true },
    }))
  }

  clear(path: string) {
    this.#fields.update((fields) => {
      const rest = { ...fields }
      delete rest[path]
      return rest
    })
  }

  /** Runs every registered field's checks: whether all passed. */
  validateAll() {
    let valid = true
    for (const [path, config] of this.#configs)
      if (!this.validate(path, config).valid) valid = false
    return valid
  }

  /** Runs an action: a built-in one here, any other by the app's handler of that name. */
  async execute(binding: ActionBinding): Promise<void> {
    const resolved = resolveAction(binding, this.getSnapshot())
    const params = resolved.params ?? {}
    const path = typeof params.statePath === "string" ? params.statePath : ""
    switch (resolved.action) {
      case "setState":
        if (path) this.set(path, params.value)
        return
      case "pushState":
        if (path) {
          const list = (this.get(path) as unknown[] | undefined) ?? []
          this.set(path, [...list, deepResolve(params.value, this.get)])
          if (
            typeof params.clearStatePath === "string" &&
            params.clearStatePath
          )
            this.set(params.clearStatePath, "")
        }
        return
      case "removeState":
        if (path && params.index !== undefined) {
          const list = (this.get(path) as unknown[] | undefined) ?? []
          this.set(
            path,
            list.filter((_, index) => index !== params.index)
          )
        }
        return
      case "validateForm": {
        const valid = this.validateAll()
        const errors: Record<string, string[]> = {}
        for (const [field, state] of Object.entries(this.#fields()))
          if (state.result && !state.result.valid)
            errors[field] = state.result.errors
        this.set(path || "/formValidation", { valid, errors })
        return
      }
    }
    const handler = this.handlers[resolved.action]
    if (!handler) {
      console.warn(`No handler registered for action: ${resolved.action}`)
      return
    }
    const confirm = resolved.confirm
    if (confirm && !window.confirm(`${confirm.title}\n\n${confirm.message}`))
      return
    await executeAction({
      action: resolved,
      handler,
      setState: this.set,
      executeAction: (next) => this.execute(next),
    })
  }
}

/** What every element of a spec reads: the spec, the registry, and whether it is still streaming. */
interface RenderContext {
  readonly spec: Signal<Spec | null | undefined>
  readonly registry: Signal<JsonRenderRegistry>
  readonly loading: Signal<boolean>
}

const RENDER = new InjectionToken<RenderContext>("json-render spec")

/** The element a catalog component draws, which its children read too. */
const ELEMENT = new InjectionToken<JsonRenderNode>("json-render element")

/** Runs `bindings` one after another, their params resolved against the state as each runs. */
async function run(
  ui: JsonUi,
  bindings: ActionBinding | ActionBinding[] | undefined,
  context: () => PropResolutionContext,
  cancelled: () => boolean = () => false
) {
  if (!bindings) return
  for (const binding of Array.isArray(bindings) ? bindings : [bindings]) {
    if (cancelled()) break
    if (!binding.params) {
      await ui.execute(binding)
      continue
    }
    const live = { ...context(), stateModel: ui.getSnapshot() }
    const params = Object.fromEntries(
      Object.entries(binding.params).map(([key, value]) => [
        key,
        resolveActionParam(value, live),
      ])
    )
    await ui.execute({ ...binding, params } as ActionBinding)
  }
}

/** Whether two records hold the same values, key for key. */
function sameValues(a: Record<string, unknown>, b: Record<string, unknown>) {
  const keys = Object.keys(a)
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => a[key] === b[key])
  )
}

/**
 * One element of the spec, by its key: its catalog component, given its props resolved, while its
 * `visible` condition holds. Its own element only holds the component's (`display: contents`).
 */
@Component({
  selector: "kui-json-render-element",
  imports: [NgComponentOutlet],
  providers: [
    { provide: ELEMENT, useExisting: forwardRef(() => JsonRenderNode) },
  ],
  host: { style: "display: contents" },
  template: `
    @if (component(); as type) {
      <ng-container *ngComponentOutlet="type" />
    }
  `,
})
class JsonRenderNode implements JsonRenderElement {
  readonly elementKey = input.required<string>()
  /** The item a repeat draws it for; an element inside it inherits the item. */
  readonly scope = input<RepeatScope>()

  readonly #ui = inject(JsonUi)
  readonly #render = inject(RENDER)
  readonly #parent = inject(ELEMENT, { optional: true, skipSelf: true })

  readonly repeatScope: Signal<RepeatScope | undefined> = computed(
    () => this.scope() ?? this.#parent?.repeatScope()
  )
  /** The element as the spec has it. */
  readonly element = computed<UIElement | undefined>(
    () => this.#render.spec()?.elements[this.elementKey()]
  )
  readonly context = computed<PropResolutionContext>(() => {
    const scope = this.repeatScope()
    return {
      stateModel: this.#ui.state(),
      ...(scope && {
        repeatItem: scope.item,
        repeatIndex: scope.index,
        repeatBasePath: scope.basePath,
      }),
    }
  })
  /**
   * Its `visible` condition: on a repeat outside any other, the parts about `$item` and `$index`
   * filter its items, and the rest shows or hides it.
   */
  readonly #visibility = computed(() => {
    const element = this.element()
    return element?.repeat && !this.repeatScope()
      ? splitRepeatVisibility(element.visible)
      : { container: element?.visible, itemFilter: undefined }
  })
  /** Which of a repeat's items it draws its children for. */
  readonly itemFilter: Signal<VisibilityCondition | undefined> = computed(
    () => this.#visibility().itemFilter
  )
  readonly #visible = computed(() => {
    const condition = this.#visibility().container
    return (
      condition === undefined || evaluateVisibility(condition, this.context())
    )
  })
  readonly props = computed(() =>
    resolveElementProps(this.element()?.props ?? {}, this.context())
  )
  readonly bindings = computed(() =>
    resolveBindings(this.element()?.props ?? {}, this.context())
  )
  readonly loading = this.#render.loading
  protected readonly component = computed(() => {
    const element = this.element()
    if (!element || !this.#visible()) return null
    return this.#render.registry()[element.type] ?? null
  })

  constructor() {
    effect(() => {
      const element = this.element()
      if (!element && !this.loading())
        console.warn(
          `[json-render] Missing element "${this.elementKey()}". It will not render.`
        )
      else if (element && !this.#render.registry()[element.type])
        console.warn(
          `[json-render] No renderer for component type: ${element.type}`
        )
    })
    this.#watch()
  }

  readonly emit = (event: string) => {
    void run(this.#ui, this.element()?.on?.[event], () => this.context())
  }

  readonly on = (event: string): EventHandle => {
    const binding = this.element()?.on?.[event]
    if (!binding)
      return { emit: () => {}, shouldPreventDefault: false, bound: false }
    const bindings = Array.isArray(binding) ? binding : [binding]
    return {
      emit: () => this.emit(event),
      shouldPreventDefault: bindings.some((each) => each.preventDefault),
      bound: true,
    }
  }

  /**
   * Its `watch`: when the state at a watched path changes, the actions bound to that path run, as
   * json-render's renderers run them (not for the values it starts with).
   */
  #watch() {
    const watched = computed(
      () => {
        const watch = this.element()?.watch
        if (!watch) return undefined
        const state = this.#ui.state()
        return Object.fromEntries(
          Object.keys(watch).map((path) => [path, getByPath(state, path)])
        )
      },
      {
        equal: (a, b) => (a && b ? sameValues(a, b) : a === b),
      }
    )
    let previous: Record<string, unknown> | undefined
    effect((onCleanup) => {
      const values = watched()
      const before = previous
      previous = values
      if (!values || !before) return
      let cancelled = false
      onCleanup(() => (cancelled = true))
      untracked(() => {
        const watch = this.element()?.watch ?? {}
        void (async () => {
          for (const [path, bindings] of Object.entries(watch)) {
            if (cancelled) break
            if (values[path] === before[path]) continue
            await run(
              this.#ui,
              bindings,
              () => this.context(),
              () => cancelled
            )
          }
        })().catch(console.error)
      })
    })
  }
}

/**
 * The children of the element whose component draws it: each of its `children`, or, on a repeat,
 * each of them once per item of the state array, in that item's scope. Its own element only holds
 * theirs (`display: contents`).
 */
@Component({
  selector: "kui-json-render-children",
  imports: [JsonRenderNode],
  host: { style: "display: contents" },
  template: `
    @for (child of children(); track child.id) {
      <kui-json-render-element [elementKey]="child.key" [scope]="child.scope" />
    }
  `,
})
export class JsonRenderChildren {
  readonly #ui = inject(JsonUi)
  readonly #element = inject(ELEMENT)
  protected readonly children = computed(() => {
    const element = this.#element.element()
    const keys = element?.children ?? []
    const repeat = element?.repeat
    if (!repeat) return keys.map((key) => ({ id: key, key, scope: undefined }))
    const statePath = resolveRepeatStatePath(
      repeat.statePath,
      this.#element.repeatScope()?.basePath
    )
    if (statePath === undefined) {
      console.warn(
        "[json-render] $item in repeat.statePath used outside of a repeat scope"
      )
      return []
    }
    const items = getByPath(this.#ui.state(), statePath)
    const filter = this.#element.itemFilter()
    const context = this.#element.context()
    return (Array.isArray(items) ? items : []).flatMap((item, index) => {
      const scope = {
        item,
        index,
        basePath: resolveRepeatItemStatePath(statePath, index),
      }
      if (
        filter !== undefined &&
        !evaluateVisibility(filter, {
          ...context,
          repeatItem: item,
          repeatIndex: index,
          repeatBasePath: scope.basePath,
        })
      )
        return []
      const itemKey =
        repeat.key && item !== null && typeof item === "object"
          ? String((item as Record<string, unknown>)[repeat.key] ?? index)
          : String(index)
      return keys.map((key) => ({ id: `${itemKey}/${key}`, key, scope }))
    })
  })
}

/**
 * A spec drawn with a registry's components: json-render's `JSONUIProvider` and `Renderer` in one.
 * Its state starts as the spec's own (`state`) and follows the spec as it changes; `handlers`
 * answer the actions an app adds. While `loading`, the elements still to arrive are not reported
 * missing. Its own element only holds the root's (`display: contents`).
 */
@Component({
  selector: "kui-json-renderer",
  imports: [JsonRenderNode],
  providers: [
    JsonUi,
    { provide: RENDER, useExisting: forwardRef(() => JsonRenderer) },
  ],
  host: { style: "display: contents" },
  template: `
    @if (root(); as key) {
      <kui-json-render-element [elementKey]="key" />
    }
  `,
})
export class JsonRenderer implements OnChanges, RenderContext {
  readonly spec = input<Spec | null | undefined>(null)
  readonly registry = input.required<JsonRenderRegistry>()
  readonly loading = input(false, { transform: booleanAttribute })
  readonly handlers = input<JsonRenderHandlers>()
  readonly #ui = inject(JsonUi)
  protected readonly root = computed(() => {
    const spec = this.spec()
    return spec?.root && spec.elements[spec.root] ? spec.root : null
  })

  // Before the elements are checked, so they draw with the spec's state from the first frame.
  ngOnChanges() {
    this.#ui.seed(this.spec()?.state ?? undefined)
    this.#ui.handlers = this.handlers() ?? {}
  }
}

/** The element a catalog component draws: in its class, `injectElement<Props>()`. */
export function injectElement<P = Record<string, unknown>>() {
  return inject(ELEMENT) as unknown as JsonRenderElement<P>
}

/** json-render's state, validation and actions, from inside a spec. */
export function injectJsonUi() {
  return inject(JsonUi)
}

/** json-render's `useBoundProp`: a setter writing a prop's value to the path it is bound to. */
export function boundProp<T>(binding: () => string | undefined) {
  const ui = inject(JsonUi)
  return (value: T) => {
    const path = untracked(binding)
    if (path) ui.set(path, value)
  }
}

/** json-render's `useStateBinding`: the state at `path`, and a setter for it. */
export function stateBinding<T>(path: () => string) {
  const ui = inject(JsonUi)
  const value = computed(() => getByPath(ui.state(), path()) as T | undefined)
  return [value, (next: T) => ui.set(untracked(path), next)] as const
}

/**
 * json-render's `useFieldValidation`: the checks of the field at `path`, registered for
 * `validateForm` while it is in the page, and their last result.
 */
export function fieldValidation(
  path: () => string,
  config: () => ValidationConfig | undefined
) {
  const ui = inject(JsonUi)
  effect(() => {
    const at = path()
    const checks = config()
    if (at && checks) ui.register(at, checks)
  })
  inject(DestroyRef).onDestroy(() => ui.clear(untracked(path)))
  const state = computed(() => ui.fields()[path()] ?? NO_FIELD)
  return {
    state,
    errors: computed(() => state().result?.errors ?? []),
    isValid: computed(() => state().result?.valid ?? true),
    validate: () =>
      ui.validate(untracked(path), untracked(config) ?? { checks: [] }),
    touch: () => ui.touch(untracked(path)),
    clear: () => ui.clear(untracked(path)),
  }
}

/**
 * A value held in json-render's state when the spec binds it (`binding()`), else by the component,
 * starting at the spec's value or `initial`.
 */
export function boundValue<T>(
  source: () => T | null | undefined,
  binding: () => string | undefined,
  initial: T
) {
  const ui = inject(JsonUi)
  const own = signal<T>(untracked(source) ?? initial)
  return {
    value: computed<T>(() => (binding() ? (source() ?? initial) : own())),
    set(next: T) {
      const path = untracked(binding)
      if (path) ui.set(path, next)
      else own.set(next)
    },
  }
}

/**
 * A field's checks, run when `validateOn` says (`fallback` when it does not), on a bound value
 * alone: json-render validates the state at its path. `error` is the first message of the last run.
 */
export function fieldChecks(
  binding: () => string | undefined,
  checks: () =>
    | (Omit<ValidationCheck, "args"> & {
        args?: ValidationCheck["args"] | undefined
      })[]
    | null
    | undefined,
  validateOn: () => "change" | "blur" | "submit" | null | undefined,
  fallback: "change" | "blur"
) {
  const when = computed(() => validateOn() ?? fallback)
  const config = computed<ValidationConfig | undefined>(() => {
    const list = checks()
    return binding() && list?.length
      ? {
          checks: list.map(({ args, ...check }) =>
            args === undefined ? check : { ...check, args }
          ),
          validateOn: when(),
        }
      : undefined
  })
  const field = fieldValidation(() => binding() ?? "", config)
  return {
    error: computed<string | undefined>(() => field.errors()[0]),
    on(moment: "change" | "blur") {
      if (untracked(config) && untracked(when) === moment) field.validate()
    },
  }
}

/** A part of an AI SDK message, as far as a spec is concerned. */
type MessagePart = { type: string; data?: unknown }

/**
 * The spec an AI SDK message's `data-spec` parts build (json-render's AI SDK transform sends a
 * patch, a flat spec or a nested one per part), or `null` without one: `useJsonRenderMessage`'s.
 */
export function specFromParts(parts: readonly MessagePart[]): Spec | null {
  const spec: Spec = { root: "", elements: {} }
  let found = false
  for (const part of parts) {
    if (part.type !== SPEC_DATA_PART_TYPE) continue
    const data = part.data as SpecDataPart | undefined
    if (!data || typeof data !== "object") continue
    // Copies: the spec is built in place, and the message's parts stay as they were.
    if (data.type === "patch" && data.patch) {
      applySpecPatch(spec, structuredClone(data.patch))
      found = true
    } else if (data.type === "flat" && data.spec) {
      Object.assign(spec, structuredClone(data.spec))
      found = true
    } else if (data.type === "nested" && data.spec) {
      Object.assign(spec, nestedToFlat(structuredClone(data.spec)))
      found = true
    }
  }
  return found ? spec : null
}
