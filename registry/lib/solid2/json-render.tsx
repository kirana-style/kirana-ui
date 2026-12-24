/**
 * json-render's Solid renderer on Solid 2, in place of `@json-render/solid`: that package (0.24.0,
 * peer `solid-js ^1.9`) is compiled for Solid 1 (it imports `solid-js/web`, which Solid 2 moved to
 * `@solidjs/web`), and none is published for Solid 2. This is the part of its API the catalog's
 * markup and demos use, with the same names and behaviour, on json-render's framework-free core
 * (`@json-render/core`) at the same version: `schema`, `JSONUIProvider`, `Renderer`,
 * `defineRegistry`, `useStateStore`, `useStateValue`, `useStateBinding`, `useBoundProp`,
 * `useFieldValidation` and `useJsonRenderMessage`.
 *
 * It holds the spec's state and its built-in actions (`setState`, `pushState`, `removeState`,
 * `validateForm`), resolves each element's props, bindings and visibility against the state,
 * repeats an element's children over a state array, and validates the fields that register their
 * checks. It leaves out what the catalog does not use: an external store, custom directives and
 * an element's `watch`. Remove it, and import `@json-render/solid` again, once json-render ships a
 * renderer for Solid 2.
 *
 * Solid 2 applies a write at its next flush, and a read outside a tracking scope returns the value
 * before it, where a handler reads the state it has just written (a field's checks, after its
 * value). So what a handler reads comes from json-render's store itself, and what a component
 * draws from a signal the store's changes write.
 *
 * Ported from json-render (`packages/solid/src`), Apache License 2.0, Copyright 2025 Vercel Inc.:
 * https://github.com/vercel-labs/json-render
 */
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
} from "@json-render/core"
import type {
  ActionBinding,
  Catalog,
  ComputedFunction,
  InferCatalogComponents,
  InferComponentProps,
  PropResolutionContext,
  Spec,
  SpecDataPart,
  StateModel,
  UIElement,
  ValidationConfig,
  ValidationFunction,
  ValidationResult,
} from "@json-render/core"
import { flattenToPointers } from "@json-render/core/store-utils"
import {
  Errored,
  For,
  Show,
  createContext,
  createEffect,
  createMemo,
  createSignal,
  getObserver,
  onCleanup,
  untrack,
  useContext,
} from "solid-js"
import type { Accessor } from "solid-js"
import type { JSX } from "@solidjs/web"

export type { Spec, StateModel } from "@json-render/core"

/**
 * json-render's Solid schema, as `@json-render/solid/schema` defines it: a spec's shape, what a
 * catalog provides, the built-in actions and the rules its prompt gives a model.
 */
export const schema = defineSchema(
  (s) => ({
    // What the AI-generated SPEC looks like
    spec: s.object({
      /** Root element key */
      root: s.string(),
      /** Flat map of elements by key */
      elements: s.record(
        s.object({
          /** Component type from catalog */
          type: s.ref("catalog.components"),
          /** Component props */
          props: s.propsOf("catalog.components"),
          /** Child element keys (flat reference) */
          children: s.array(s.string()),
          on: { ...s.any(), ...s.optional() },
          /** Visibility condition */
          visible: { ...s.any(), ...s.optional() },
          /** Repeat children from a state array */
          repeat: { ...s.any(), ...s.optional() },
          watch: { ...s.any(), ...s.optional() },
        })
      ),
      state: { ...s.record(s.any()), ...s.optional() },
    }),
    // What the CATALOG must provide
    catalog: s.object({
      /** Component definitions */
      components: s.map({
        /** Zod schema for component props */
        props: s.zod(),
        /** Slots for this component. Use ['default'] for children, or named slots like ['header', 'footer'] */
        slots: s.array(s.string()),
        /** Description for AI generation hints */
        description: s.string(),
        /** Example prop values used in prompt examples (auto-generated from Zod schema if omitted) */
        example: s.any(),
      }),
      /** Action definitions (optional) */
      actions: s.map({
        /** Zod schema for action params */
        params: s.zod(),
        /** Description for AI generation hints */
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
      // Element integrity
      "CRITICAL INTEGRITY CHECK: Before outputting ANY element that references children, you MUST have already output (or will output) each child as its own element. If an element has children: ['a', 'b'], then elements 'a' and 'b' MUST exist. A missing child element causes that entire branch of the UI to be invisible.",
      "SELF-CHECK: After generating all elements, mentally walk the tree from root. Every key in every children array must resolve to a defined element. If you find a gap, output the missing element immediately.",
      'REQUIRED FIELDS: Every element MUST include a "children" array. Leaf elements (text, badges, inputs, images) use an empty array: "children": []. Omitting "children" fails validation.',
      // Field placement
      'CRITICAL: The "visible" field goes on the ELEMENT object, NOT inside "props". Correct: {"type":"<ComponentName>","props":{},"visible":{"$state":"/tab","eq":"home"},"children":[...]}.',
      'CRITICAL: The "on" field goes on the ELEMENT object, NOT inside "props". Use on.press, on.change, on.submit etc. NEVER put action/actionParams inside props.',
      // State and data
      "When the user asks for a UI that displays data (e.g. blog posts, products, users), ALWAYS include a state field with realistic sample data. The state field is a top-level field on the spec (sibling of root/elements).",
      'When building repeating content backed by a state array (e.g. posts, products, items), use the "repeat" field on a container element. Example: { "type": "<ContainerComponent>", "props": {}, "repeat": { "statePath": "/posts", "key": "id" }, "children": ["post-card"] }. For a nested list stored on the enclosing item, use "repeat": { "statePath": { "$item": "comments" }, "key": "id" }. The $item statePath form is valid only inside another repeat. Replace <ContainerComponent> with an appropriate component from the AVAILABLE COMPONENTS list. Inside repeated children, use { "$item": "field" } to read a field from the current item, and { "$index": true } for the current array index. For two-way binding to an item field use { "$bindItem": "completed" }. Do NOT hardcode individual elements for each array item.',
      // Design quality
      "Design with visual hierarchy: use container components to group content, heading components for section titles, proper spacing, and status indicators. ONLY use components from the AVAILABLE COMPONENTS list.",
      "For data-rich UIs, use multi-column layout components if available. For forms and single-column content, use vertical layout components. ONLY use components from the AVAILABLE COMPONENTS list.",
      "Always include realistic, professional-looking sample data. For blogs include 3-4 posts with varied titles, authors, dates, categories. For products include names, prices, images. Never leave data empty.",
    ],
  }
)

type StateChange = { path: string; value: unknown }

export interface StateContextValue {
  /** The state, followed where it is read in a tracking scope. */
  readonly state: StateModel
  get: (path: string) => unknown
  set: (path: string, value: unknown) => void
  update: (updates: Record<string, unknown>) => void
  getSnapshot: () => StateModel
}

export interface FieldValidationState {
  touched: boolean
  validated: boolean
  result: ValidationResult | null
}

interface ValidationContextValue {
  /** Each field's last result, followed where it is read in a tracking scope. */
  readonly fieldStates: Record<string, FieldValidationState>
  validate: (path: string, config: ValidationConfig) => ValidationResult
  validateAll: () => boolean
  registerField: (path: string, config: ValidationConfig) => void
}

/** What every element reads: the state, its fields' checks, the actions and `$computed`'s functions. */
interface Runtime {
  state: StateContextValue
  validation: ValidationContextValue
  execute: (binding: ActionBinding) => Promise<void>
  readonly functions: Record<string, ComputedFunction> | undefined
}

const RuntimeContext = createContext<Runtime>()

/** The item a repeated element is drawn for. */
interface RepeatScopeValue {
  readonly item: unknown
  readonly index: number
  readonly basePath: string
}

const RepeatScopeContext = createContext<RepeatScopeValue | null>(null)

/** Handle returned by `on()` for an event: whether it is bound, and how to fire it. */
export interface EventHandle {
  /** Fire the event (resolve action bindings) */
  emit: () => void
  /** Whether any binding requested preventDefault */
  shouldPreventDefault: boolean
  /** Whether any handler is bound to this event */
  bound: boolean
}

/** What a catalog's component is given: its resolved props, children, events and bindings. */
export interface BaseComponentProps<P = Record<string, unknown>> {
  props: P
  children?: JSX.Element | undefined
  /** Fires the event's actions. */
  emit: (event: string) => void
  /** The event's handle, to read `shouldPreventDefault` before firing it. */
  on: (event: string) => EventHandle
  /** The state path each `$bindState` / `$bindItem` prop writes back to, by prop. */
  bindings?: Record<string, string> | undefined
  loading?: boolean | undefined
}

export type ComponentFn<
  C extends Catalog,
  K extends keyof InferCatalogComponents<C>,
> = (ctx: BaseComponentProps<InferComponentProps<C, K>>) => JSX.Element

export type Components<C extends Catalog> = {
  [K in keyof InferCatalogComponents<C>]: ComponentFn<C, K>
}

export interface ComponentRenderProps<P = Record<string, unknown>> {
  element: UIElement<string, P>
  children?: JSX.Element | undefined
  emit: (event: string) => void
  on: (event: string) => EventHandle
  bindings?: Record<string, string> | undefined
  loading?: boolean | undefined
}

export type ComponentRenderer<P = Record<string, unknown>> = (
  props: ComponentRenderProps<P>
) => JSX.Element

export type ComponentRegistry = Record<string, ComponentRenderer>

export interface JSONUIProviderProps {
  /** Component registry */
  registry: ComponentRegistry
  /** Initial state model; a change to it writes the paths it changes. */
  initialState?: StateModel | undefined
  /** Handlers of the actions an app adds to its catalog */
  handlers?:
    | Record<string, (params: Record<string, unknown>) => unknown>
    | undefined
  /** Navigation function */
  navigate?: ((path: string) => void) | undefined
  /** Custom validation functions */
  validationFunctions?: Record<string, ValidationFunction> | undefined
  /** Named functions for `$computed` expressions in props */
  functions?: Record<string, ComputedFunction> | undefined
  /** Callback when state changes */
  onStateChange?: ((changes: StateChange[]) => void) | undefined
  children: JSX.Element
}

function createState(props: JSONUIProviderProps): StateContextValue {
  const store = createStateStore(untrack(() => props.initialState) ?? {})
  // Written by a handler, and by the effect below when the spec's state streams in.
  const [state, setState] = createSignal(store.getSnapshot(), {
    equals: false,
    ownedWrite: true,
  })
  onCleanup(store.subscribe(() => setState(store.getSnapshot())))

  /** Writes `updates` and reports the paths whose value changed. */
  const write = (updates: Record<string, unknown>) => {
    const before = store.getSnapshot()
    store.update(updates)
    const changes = Object.entries(updates)
      .filter(([path, value]) => getByPath(before, path) !== value)
      .map(([path, value]) => ({ path, value }))
    if (changes.length > 0) untrack(() => props.onStateChange)?.(changes)
  }

  // The spec's own state, as it streams in or changes: the paths it changes are written, and what
  // the reader changed elsewhere stays.
  let seeded = flattenToPointers(untrack(() => props.initialState) ?? {})
  createEffect(
    () => props.initialState,
    (initial) => {
      const next = initial ? flattenToPointers(initial) : {}
      const updates: Record<string, unknown> = {}
      for (const path of new Set([
        ...Object.keys(seeded),
        ...Object.keys(next),
      ]))
        if (seeded[path] !== next[path]) updates[path] = next[path]
      seeded = next
      if (Object.keys(updates).length > 0) write(updates)
    }
  )

  return {
    // A handler reads the store, which a write it has just made has reached.
    get state() {
      return getObserver() ? state() : store.getSnapshot()
    },
    get: (path) => store.get(path),
    set: (path, value) => write({ [path]: value }),
    update: write,
    getSnapshot: () => store.getSnapshot(),
  }
}

function createValidation(
  state: StateContextValue,
  props: JSONUIProviderProps
): ValidationContextValue {
  const configs: Record<string, ValidationConfig> = {}
  let results: Record<string, FieldValidationState> = {}
  const [tracked, setTracked] = createSignal(results, {
    equals: false,
    ownedWrite: true,
  })

  const validate = (path: string, config: ValidationConfig) => {
    const stateModel = state.getSnapshot()
    const result = runValidation(config, {
      value: getByPath(stateModel, path),
      stateModel,
      customFunctions: props.validationFunctions ?? {},
    })
    results = {
      ...results,
      [path]: {
        touched: results[path]?.touched ?? true,
        validated: true,
        result,
      },
    }
    setTracked(results)
    return result
  }

  return {
    // `validateForm` reads the results `validateAll` has just written.
    get fieldStates() {
      return getObserver() ? tracked() : results
    },
    validate,
    validateAll: () =>
      Object.entries(configs)
        .map(([path, config]) => validate(path, config).valid)
        .every(Boolean),
    // Every field that has checks: `validateForm` runs them all, the hidden ones' too.
    registerField: (path, config) => {
      configs[path] = config
    },
  }
}

let generatedIds = 0

/** A `pushState` value with its `{ $state }` reads and its `"$id"`s filled in. */
function deepResolveValue(
  value: unknown,
  get: (path: string) => unknown
): unknown {
  if (value === "$id") return `${Date.now()}-${++generatedIds}`
  if (Array.isArray(value))
    return value.map((item) => deepResolveValue(item, get))
  if (value === null || typeof value !== "object") return value
  const entries = Object.entries(value)
  const [first] = entries
  if (
    entries.length === 1 &&
    first?.[0] === "$state" &&
    typeof first[1] === "string"
  )
    return get(first[1])
  if (entries.length === 1 && first?.[0] === "$id")
    return `${Date.now()}-${++generatedIds}`
  return Object.fromEntries(
    entries.map(([key, item]) => [key, deepResolveValue(item, get)])
  )
}

function createActions(
  state: StateContextValue,
  validation: ValidationContextValue,
  props: JSONUIProviderProps
) {
  const execute = async (binding: ActionBinding): Promise<void> => {
    const resolved = resolveAction(binding, state.getSnapshot())
    const params = resolved.params ?? {}
    const path =
      typeof params.statePath === "string" ? params.statePath : undefined
    switch (resolved.action) {
      case "setState":
        if (path) state.set(path, params.value)
        return
      case "pushState":
        if (path) {
          const list = (state.get(path) as unknown[] | undefined) ?? []
          state.set(path, [...list, deepResolveValue(params.value, state.get)])
          if (typeof params.clearStatePath === "string")
            state.set(params.clearStatePath, "")
        }
        return
      case "removeState":
        if (path && params.index !== undefined) {
          const list = (state.get(path) as unknown[] | undefined) ?? []
          state.set(
            path,
            list.filter((_, index) => index !== params.index)
          )
        }
        return
      case "validateForm": {
        const valid = validation.validateAll()
        const errors: Record<string, string[]> = {}
        for (const [field, { result }] of Object.entries(
          validation.fieldStates
        ))
          if (result && !result.valid) errors[field] = result.errors
        state.set(path || "/formValidation", { valid, errors })
        return
      }
    }
    const handler = props.handlers?.[resolved.action]
    if (!handler) {
      console.warn(`No handler registered for action: ${resolved.action}`)
      return
    }
    // An action that asks first runs once the reader agrees. json-render's Solid package draws
    // a dialog of its own for this; the browser's is the smallest that asks the same.
    const { confirm } = resolved
    if (confirm && !window.confirm(`${confirm.title}\n\n${confirm.message}`))
      return
    await executeAction({
      action: resolved,
      handler,
      setState: state.set,
      ...(props.navigate === undefined ? {} : { navigate: props.navigate }),
      executeAction: execute,
    })
  }
  return execute
}

/**
 * The state, checks and actions of the elements inside it. `registry` is the `Renderer`'s, kept
 * here as json-render's provider takes it.
 */
export function JSONUIProvider(props: JSONUIProviderProps) {
  const state = createState(props)
  const validation = createValidation(state, props)
  const runtime: Runtime = {
    state,
    validation,
    execute: createActions(state, validation, props),
    get functions() {
      return props.functions
    },
  }
  return <RuntimeContext value={runtime}>{props.children}</RuntimeContext>
}

function useRuntime() {
  return useContext(RuntimeContext)
}

export function useStateStore(): StateContextValue {
  return useRuntime().state
}

/** The value at `path`, followed as the state changes. */
export function useStateValue<T>(path: string): Accessor<T | undefined> {
  const store = useStateStore()
  return createMemo(() => getByPath(store.state, path) as T | undefined)
}

/** The value at `path`, and how to write it. */
export function useStateBinding<T>(
  path: string
): [Accessor<T | undefined>, (value: T) => void] {
  const store = useStateStore()
  return [useStateValue<T>(path), (value) => store.set(path, value)]
}

/**
 * A bound prop: its value as the renderer resolved it, and a setter that writes the state at the
 * path the spec binds it to (none while it is not bound).
 */
export function useBoundProp<T>(
  propValue: T | undefined,
  bindingPath: string | undefined
): [T | undefined, (value: T) => void] {
  const store = useStateStore()
  return [
    propValue,
    (value) => {
      if (bindingPath) store.set(bindingPath, value)
    },
  ]
}

/** A field's checks at `path`: registered for `validateForm`, run by `validate`. */
export function useFieldValidation(path: string, config?: ValidationConfig) {
  const { validation } = useRuntime()
  if (path && config) validation.registerField(path, config)
  const state = createMemo<FieldValidationState>(
    () =>
      validation.fieldStates[path] ?? {
        touched: false,
        validated: false,
        result: null,
      }
  )
  return {
    state,
    validate: () => validation.validate(path, config ?? { checks: [] }),
    errors: createMemo(() => state().result?.errors ?? []),
    isValid: createMemo(() => state().result?.valid ?? true),
  }
}

/** Each catalog component as a component the renderer draws. */
export function defineRegistry<C extends Catalog>(
  _catalog: C,
  options: { components: Components<C> }
): { registry: ComponentRegistry } {
  const registry: ComponentRegistry = {}
  for (const [name, component] of Object.entries(options.components) as [
    string,
    (ctx: BaseComponentProps) => JSX.Element,
  ][]) {
    registry[name] = (render) =>
      component({
        get props() {
          return render.element.props
        },
        get children() {
          return render.children
        },
        get emit() {
          return render.emit
        },
        get on() {
          return render.on
        },
        get bindings() {
          return render.bindings
        },
        get loading() {
          return render.loading
        },
      })
  }
  return { registry }
}

interface ElementProps {
  element: UIElement
  spec: Spec
  registry: ComponentRegistry
  loading?: boolean | undefined
  fallback?: ComponentRenderer | undefined
}

/** A child the spec names but has not defined: none yet while it streams, a mistake after. */
function Missing(props: {
  name: string
  parent: string
  loading?: boolean | undefined
}) {
  if (!untrack(() => props.loading))
    console.warn(
      `[json-render] Missing element "${untrack(() => props.name)}" referenced as child of "${untrack(() => props.parent)}". This element will not render.`
    )
  return null
}

/** The elements `keys` names, each one drawn once it is in the spec. */
function ElementList(
  props: Omit<ElementProps, "element"> & { keys: string[]; parent: string }
) {
  return (
    <For each={props.keys}>
      {(key) => (
        <Show
          when={props.spec.elements[key]}
          fallback={
            <Missing name={key} parent={props.parent} loading={props.loading} />
          }
        >
          {(element) => (
            <ElementRenderer
              element={element()}
              spec={props.spec}
              registry={props.registry}
              loading={props.loading}
              fallback={props.fallback}
            />
          )}
        </Show>
      )}
    </For>
  )
}

/** An element's children: its own, or one set of them per item of a state array (`repeat`). */
function ElementChildren(props: ElementProps) {
  const store = useStateStore()
  const parent = useContext(RepeatScopeContext)
  const path = createMemo(() => {
    const repeat = props.element.repeat
    return repeat && resolveRepeatStatePath(repeat.statePath, parent?.basePath)
  })
  const items = createMemo(() => {
    const at = path()
    return at
      ? ((getByPath(store.state, at) as unknown[] | undefined) ?? [])
      : []
  })
  // An item keeps its children while it changes, by its `key` field where the repeat names one.
  const keyOf = (item: unknown) => {
    const key = untrack(() => props.element.repeat?.key)
    return key && item !== null && typeof item === "object"
      ? ((item as Record<string, unknown>)[key] ?? item)
      : item
  }
  return (
    <Show
      when={props.element.repeat}
      fallback={
        <ElementList
          keys={props.element.children ?? []}
          parent={props.element.type}
          spec={props.spec}
          registry={props.registry}
          loading={props.loading}
          fallback={props.fallback}
        />
      }
    >
      <For each={items()} keyed={keyOf}>
        {(item, index) => (
          <RepeatScopeContext
            value={{
              get item() {
                return item()
              },
              get index() {
                return index()
              },
              get basePath() {
                return resolveRepeatItemStatePath(path() ?? "", index())
              },
            }}
          >
            <ElementList
              keys={props.element.children ?? []}
              parent={props.element.type}
              spec={props.spec}
              registry={props.registry}
              loading={props.loading}
              fallback={props.fallback}
            />
          </RepeatScopeContext>
        )}
      </For>
    </Show>
  )
}

/** An element: drawn with its catalog component while it is visible, its expressions resolved. */
function ElementRenderer(props: ElementProps) {
  const runtime = useRuntime()
  const repeat = useContext(RepeatScopeContext)
  /** What the element's expressions read: `stateModel`, and the item it repeats for. */
  const scope = (stateModel: StateModel): PropResolutionContext => ({
    stateModel,
    ...(runtime.functions === undefined
      ? {}
      : { functions: runtime.functions }),
    ...(repeat && {
      repeatItem: repeat.item,
      repeatIndex: repeat.index,
      repeatBasePath: repeat.basePath,
    }),
  })
  const visible = createMemo(
    () =>
      props.element.visible === undefined ||
      evaluateVisibility(props.element.visible, scope(runtime.state.state))
  )
  const element = createMemo(() => ({
    ...props.element,
    props: resolveElementProps(
      props.element.props ?? {},
      scope(runtime.state.state)
    ),
  }))
  const bindings = createMemo(() =>
    resolveBindings(props.element.props ?? {}, scope(runtime.state.state))
  )

  const bound = (event: string) => {
    const binding = props.element.on?.[event]
    return binding ? (Array.isArray(binding) ? binding : [binding]) : []
  }
  const fire = async (event: string) => {
    for (const binding of bound(event)) {
      // The params read the state as it is now, which a write just before has reached.
      const live = scope(runtime.state.getSnapshot())
      await runtime.execute(
        binding.params
          ? {
              ...binding,
              params: Object.fromEntries(
                Object.entries(binding.params).map(([key, value]) => [
                  key,
                  resolveActionParam(value, live),
                ])
              ),
            }
          : binding
      )
    }
  }
  const emit = (event: string) => void fire(event)
  const on = (event: string): EventHandle => {
    const actions = bound(event)
    return {
      emit: () => emit(event),
      shouldPreventDefault: actions.some((action) => action.preventDefault),
      bound: actions.length > 0,
    }
  }

  return (
    <Show when={visible()}>
      <Errored
        fallback={(error) => {
          console.error(
            `[json-render] Rendering error in <${untrack(() => props.element.type)}>:`,
            error()
          )
          return null
        }}
      >
        {/* Keyed: the component is created once for its type, and follows the element's props. */}
        <Show
          when={props.registry[props.element.type] ?? props.fallback}
          keyed
          fallback={<Unknown type={props.element.type} />}
        >
          {(Component) => (
            <Component
              element={element()}
              emit={emit}
              on={on}
              bindings={bindings()}
              loading={props.loading}
            >
              <ElementChildren
                element={props.element}
                spec={props.spec}
                registry={props.registry}
                loading={props.loading}
                fallback={props.fallback}
              />
            </Component>
          )}
        </Show>
      </Errored>
    </Show>
  )
}

/** A type the registry does not have, which draws nothing. */
function Unknown(props: { type: string }) {
  console.warn(`No renderer for component type: ${untrack(() => props.type)}`)
  return null
}

export interface RendererProps {
  /** The UI spec to render */
  spec: Spec | null
  /** Component registry */
  registry: ComponentRegistry
  /** Whether the spec is still streaming: a child it names may not have arrived. */
  loading?: boolean | undefined
  /** Fallback component for unknown types */
  fallback?: ComponentRenderer | undefined
}

/** A spec drawn from its root, inside a `JSONUIProvider`. */
export function Renderer(props: RendererProps) {
  return (
    <Show
      when={props.spec?.root ? props.spec.elements[props.spec.root] : undefined}
    >
      {(root) => (
        <ElementRenderer
          element={root()}
          spec={props.spec!}
          registry={props.registry}
          loading={props.loading}
          fallback={props.fallback}
        />
      )}
    </Show>
  )
}

/** A part of an AI SDK message, as far as the spec's parts need: its type, text and data. */
export interface DataPart {
  type: string
  text?: string | undefined
  data?: unknown
}

/** A copy of a part's JSON, out of the chat's store, which the spec built from it may then change. */
const cloneJson = <T,>(value: T): T => JSON.parse(JSON.stringify(value))

/** The spec a message's `data-spec` parts build, or `null` while it has none. */
export function buildSpecFromParts(parts: readonly DataPart[]): Spec | null {
  const spec: Spec = { root: "", elements: {} }
  let found = false
  for (const part of parts) {
    if (part.type !== SPEC_DATA_PART_TYPE) continue
    const data = part.data as SpecDataPart | null | undefined
    if (data?.type === "patch" && data.patch) {
      found = true
      applySpecPatch(spec, cloneJson(data.patch))
    } else if (data?.type === "flat" && data.spec) {
      found = true
      Object.assign(spec, cloneJson(data.spec))
    } else if (data?.type === "nested" && data.spec) {
      found = true
      Object.assign(spec, nestedToFlat(cloneJson(data.spec)))
    }
  }
  return found ? spec : null
}

/** A message's text parts, each trimmed, as paragraphs. */
export function getTextFromParts(parts: readonly DataPart[]): string {
  return parts
    .filter((part) => part.type === "text" && typeof part.text === "string")
    .map((part) => part.text!.trim())
    .filter(Boolean)
    .join("\n\n")
}

/** The spec and the text of a message's parts, following them as they stream. */
export function useJsonRenderMessage(getParts: () => readonly DataPart[]) {
  const result = createMemo(() => {
    const parts = getParts()
    return { spec: buildSpecFromParts(parts), text: getTextFromParts(parts) }
  })
  return {
    get spec() {
      return result().spec
    },
    get text() {
      return result().text
    },
    get hasSpec() {
      const spec = result().spec
      return spec !== null && Object.keys(spec.elements).length > 0
    },
  }
}
