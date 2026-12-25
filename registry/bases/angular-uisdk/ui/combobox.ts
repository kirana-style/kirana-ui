/**
 * ui-sdk's combobox (`uiCombobox`) with Base UI's items-driven API: `items` (strings, objects with
 * a `label` and `value`, or groups with their own `items`) go to `ComboboxList` and
 * `ComboboxCollection`, which draw each through the caller's `<ng-template let-item>`; ui-sdk
 * filters the items drawn as it is typed in (each by its label, as Base UI's
 * `itemToStringLabel` names it), hides a group with none shown, highlights, chooses and places the
 * popup. A value, or a list of them (`multiple`), is the items themselves, in the shape they were
 * given.
 */
import { NgTemplateOutlet } from "@angular/common"
import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  InjectionToken,
  Injector,
  TemplateRef,
  ViewContainerRef,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from "@angular/core"
import type { OnInit, Signal } from "@angular/core"
import {
  Combobox as UiCombobox,
  ComboboxChip as UiComboboxChip,
  ComboboxChipRemove as UiComboboxChipRemove,
  ComboboxChips as UiComboboxChips,
  ComboboxClear as UiComboboxClear,
  ComboboxContent as UiComboboxContent,
  ComboboxEmpty as UiComboboxEmpty,
  ComboboxGroup as UiComboboxGroup,
  ComboboxGroupLabel as UiComboboxGroupLabel,
  ComboboxInput as UiComboboxInput,
  ComboboxItem as UiComboboxItem,
  ComboboxList as UiComboboxList,
  ComboboxSeparator as UiComboboxSeparator,
  ComboboxTrigger as UiComboboxTrigger,
} from "@ui-sdk/angular/combobox"
import type { ComboboxContentProps } from "@ui-sdk/angular/combobox"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { feedHostInput } from "../../../lib/angular/host-input"
import { injectLabels } from "../../../lib/angular/labels-provider"
import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { button } from "../../../styles/button.styles"
import { combobox } from "../../../styles/combobox.styles"
import { input as inputStyle } from "../../../styles/input.styles"
import { inputGroup } from "../../../styles/input-group.styles"
import {
  menuCheckableRowPadding,
  menuIndicator,
  menuLabel,
  menuPositioner,
  menuRowBase,
  menuSeparator,
  menuSurface,
} from "../../../styles/menu.styles"
import { popupMotion } from "../../../styles/overlay.styles"
import { InputGroupAddon } from "./input-group"

const list = (value: unknown): unknown[] =>
  value === undefined || value === null
    ? []
    : Array.isArray(value)
      ? [...(value as unknown[])]
      : [value]

/** An item's label, as Base UI reads it: an object's `label`, else the item as text. */
const labelOf = (item: unknown): string =>
  typeof item === "object" && item !== null && "label" in item
    ? String((item as { label: unknown }).label)
    : String(item)

/** What the registry's root gives its state: its inputs, read where they are needed. */
type Source = {
  items: Signal<readonly unknown[]>
  defaultValue: Signal<unknown>
  value: Signal<unknown>
  // oxlint-disable-next-line no-explicit-any
  itemToStringLabel: Signal<((item: any) => string) | undefined>
}

/** A combobox's state, which its parts share: its items, how one is named, and what is chosen. */
class ComboboxState {
  readonly source = signal<Source | undefined>(undefined)
  /** Whether the popup is anchored to the chips (`data-chips`). */
  readonly chips = signal(false)
  /** What has been chosen, while the caller does not hold `value`. */
  readonly chosen = signal<unknown[] | undefined>(undefined)
  /** Whether nothing matches what is typed, as ui-sdk's empty part reads it. */
  readonly empty = signal(false)
  /** The `disabled` of a `ComboboxInput`, which disables the whole combobox on ui-sdk. */
  readonly inputDisabled = signal<Signal<boolean> | undefined>(undefined)
  /**
   * What the popup is placed against, as Base UI places it: the chips, else the input's group,
   * else the trigger (with the input inside the popup). ui-sdk's own anchor is its input.
   */
  readonly anchors = {
    chips: signal<HTMLElement | null>(null),
    input: signal<HTMLElement | null>(null),
    trigger: signal<HTMLElement | null>(null),
  }
  readonly anchor = computed(
    () =>
      this.anchors.chips() ??
      this.anchors.input() ??
      this.anchors.trigger() ??
      undefined
  )
  /** Whether its search input sits in the popup, opened by a `ComboboxTrigger` outside it. */
  readonly searchInPopup = computed(
    () =>
      !!this.anchors.trigger() && !this.anchors.input() && !this.anchors.chips()
  )

  readonly items = computed(() => this.source()?.items() ?? [])
  readonly selected = computed(() => {
    const controlled = this.source()?.value()
    if (controlled !== undefined) return list(controlled)
    return this.chosen() ?? list(this.source()?.defaultValue())
  })

  label(item: unknown): string {
    const own = this.source()?.itemToStringLabel()
    return own ? own(item) : labelOf(item)
  }

  chosenLabel() {
    const chosen = this.selected()[0]
    return chosen === undefined ? "" : this.label(chosen)
  }

  /** Puts `element` as one of the popup's anchors while the part that calls it lives. */
  anchorTo(which: keyof ComboboxState["anchors"], element: HTMLElement) {
    const anchor = this.anchors[which]
    anchor.set(element)
    inject(DestroyRef).onDestroy(() => {
      if (untracked(anchor) === element) anchor.set(null)
    })
  }
}

const COMBOBOX = new InjectionToken<ComboboxState>("kui combobox")
/** A group's items, which its `ComboboxCollection` draws. */
const COMBOBOX_GROUP = new InjectionToken<Signal<readonly unknown[]>>(
  "kui combobox group"
)
/** Inside the popup: an input there searches, with no button of its own. */
const IN_CONTENT = new InjectionToken<boolean>("kui combobox in content")

const useCombobox = () => inject(COMBOBOX)
const hostElement = () =>
  inject<ElementRef<HTMLElement>>(ElementRef).nativeElement

/**
 * The combobox: `<ng-container kuiCombobox [items]="…" [(value)]="…">` around its input (or
 * trigger) and content, drawing no element, as Base UI's root: ui-sdk's (`uiCombobox`), its
 * `multiple` its own. `autoHighlight` and `disabled` go to ui-sdk's as Base UI's booleans, a bare
 * attribute on. `itemToStringLabel` and `itemToStringValue` are ui-sdk's `itemToLabel` and
 * `itemToValue`, an item's label otherwise its `label`, else the item as text, so the input shows a
 * chosen item before the list first opens. With its search input in the popup, the list opens
 * with that input empty and the chosen item highlighted, as Base UI's does; ui-sdk's input would
 * hold the chosen item's label, which typing then adds to. `#combo="kuiCombobox"` reads its
 * state, `combo.selected()` the chosen items.
 */
@Directive({
  selector: "[kuiCombobox]",
  exportAs: "kuiCombobox",
  providers: [{ provide: COMBOBOX, useFactory: () => new ComboboxState() }],
  hostDirectives: [{ directive: UiCombobox, inputs: ["multiple"] }],
})
class Combobox implements OnInit {
  readonly items = input<readonly unknown[]>([])
  readonly defaultValue = input<unknown>()
  readonly value = input<unknown>()
  readonly valueChange = output<unknown>()
  readonly autoHighlight = input(false, { transform: booleanAttribute })
  readonly disabled = input(false, { transform: booleanAttribute })
  // `any`: a caller's callback takes its own items' type.
  // oxlint-disable-next-line no-explicit-any
  readonly itemToStringLabel = input<(item: any) => string>()
  // oxlint-disable-next-line no-explicit-any
  readonly itemToStringValue = input<(item: any) => string>()
  readonly state = inject(COMBOBOX)
  readonly selected = this.state.selected

  private readonly root = inject(UiCombobox)
  private readonly feeds = [
    feedHostInput(this.root.autoHighlight, () => this.autoHighlight()),
    feedHostInput(
      this.root.disabled,
      () => this.disabled() || (this.state.inputDisabled()?.() ?? false)
    ),
    feedHostInput(
      this.root.itemToLabel,
      () => this.itemToStringLabel() ?? labelOf
    ),
    feedHostInput(this.root.itemToValue, () => this.itemToStringValue()),
    feedHostInput(this.root.value, () => this.value()),
    feedHostInput(this.root.defaultValue, () => this.defaultValue()),
  ]

  constructor() {
    const state = this.state
    state.source.set(this)
    // What is chosen (with `multiple`, the whole list), reported in the items' shape.
    this.root.valueChange.subscribe((value) => {
      state.chosen.set(list(value))
      this.valueChange.emit(
        this.root.multiple() ? list(value) : (value ?? null)
      )
    })
    const injector = inject(Injector)
    this.root.openChange.subscribe((open) => {
      if (!open || !untracked(state.searchInPopup)) return
      const api = this.root.handle.api
      api.setQuery("")
      // Once the open list has drawn its items.
      afterNextRender(
        () => {
          const chosen = untracked(state.selected)[0]
          if (chosen !== undefined) api.highlight(chosen)
        },
        { injector }
      )
    })
  }

  ngOnInit() {
    for (const write of this.feeds) write()
  }
}

/**
 * The chosen item's label (Base UI's `Combobox.Value`), or, with a template, the chosen items. A
 * `ComboboxChip` drawn in the template without a `value` stands for the chosen item at its place,
 * as Base UI's chip finds its own.
 */
@Component({
  selector: "kui-combobox-value",
  imports: [NgTemplateOutlet],
  host: { style: "display: contents" },
  template: `@if (template(); as template) {
      <ng-container
        [ngTemplateOutlet]="template"
        [ngTemplateOutletContext]="{ $implicit: state.selected() }"
      />
    } @else {
      {{ state.chosenLabel() }}
    }`,
})
class ComboboxValue {
  protected readonly state = useCombobox()
  protected readonly template = contentChild(TemplateRef)
  /** The chips drawn in its template, in the order they were drawn. */
  private readonly chips: object[] = []
  private readonly drawn = signal(0)

  /** The chosen item a chip without a value stands for, while it is drawn. */
  valueOf(chip: object): unknown {
    this.drawn()
    return this.state.selected()[this.chips.indexOf(chip)]
  }

  /** Counts `chip` among those drawn, while it lives. */
  draw(chip: object) {
    this.chips.push(chip)
    this.drawn.update((count) => count + 1)
    inject(DestroyRef).onDestroy(() => {
      this.chips.splice(this.chips.indexOf(chip), 1)
      this.drawn.update((count) => count + 1)
    })
  }
}

const CHEVRON = `<svg
  iconPlaceholder
  lucide="ChevronDownIcon"
  tabler="IconChevronDown"
  hugeicons="ArrowDown01Icon"
  phosphor="CaretDownIcon"
  remixicon="RiArrowDownSLine"
  [sx]="chevron"
></svg>`

/**
 * The button that opens it, holding its value and a chevron: `<button kuiButton
 * kuiComboboxTrigger>`, ui-sdk's trigger (`uiComboboxTrigger`). Its content then holds the search
 * input, and the button is what the popup is placed against.
 */
@Component({
  selector: "[kuiComboboxTrigger]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  hostDirectives: [UiComboboxTrigger],
  host: {
    type: "button",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `<ng-content />${CHEVRON}`,
})
class ComboboxTrigger {
  readonly sx = input<SxInput>()
  protected readonly chevron = combobox.triggerIcon
  protected readonly part = computed(() =>
    partSx(combobox.triggerOwn, this.sx())
  )

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiComboboxTrigger>`).
    keepSlot("combobox-trigger", { wins: true })
    useCombobox().anchorTo("trigger", hostElement())
  }
}

const CONTROL = '[data-slot="input-group-control"]'
/** ui-sdk's hidden fields that submit a combobox's value in a form. */
const FORM_FIELDS =
  '[data-slot="combobox-form-input"], [data-slot="combobox-value-input"]'

/**
 * The input in its input group: `<div kuiComboboxInput placeholder="…" showClear>`, ui-sdk's
 * input with the chevron that opens the list (ui-sdk's trigger, `showTrigger`, on by default) and
 * its clear button, in the page while there is something to clear. Inside the content (after a
 * `ComboboxTrigger`), it searches, and takes focus as the list opens (`autofocus`, which the
 * browser follows in a popup it shows; ui-sdk's combobox leaves focus on the trigger). Its
 * `disabled`, which ui-sdk's input takes from the root, disables the combobox.
 * Its `id` and `required` are the input's, so a `<label for>` names the input.
 */
@Component({
  selector: "[kuiComboboxInput]",
  imports: [
    IconPlaceholder,
    InputGroupAddon,
    KeepSlot,
    SxDirective,
    UiComboboxClear,
    UiComboboxInput,
    UiComboboxTrigger,
  ],
  providers: [provideSxPart()],
  host: {
    "data-slot": "input-group",
    role: "group",
    "[attr.aria-invalid]": "null",
    // The `id` is the input's, which a `<label for>` reaches: Angular would leave it on the group.
    "[attr.id]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <input
      uiComboboxInput
      kuiSlot="input-group-control"
      [attr.id]="id() ?? null"
      [required]="required()"
      [attr.autofocus]="inContent ? '' : null"
      [attr.placeholder]="placeholder() ?? null"
      [attr.aria-invalid]="ariaInvalid() ?? null"
      [sx]="control"
    />
    <div kuiInputGroupAddon align="inline-end">
      @if (showTrigger() && !inContent) {
        <button
          uiComboboxTrigger
          kuiSlot="input-group-button"
          type="button"
          tabindex="-1"
          data-size="icon-xs"
          [attr.data-placeholder]="state.selected().length ? null : ''"
          [sx]="triggerLook"
        >
          ${CHEVRON}
        </button>
      }
      @if (showClear()) {
        <button
          *uiComboboxClear
          kuiSlot="combobox-clear"
          type="button"
          tabindex="-1"
          data-size="icon-xs"
          [attr.aria-label]="clearLabel() ?? labels().clear"
          [sx]="clearLook"
        >
          <svg
            iconPlaceholder
            lucide="XIcon"
            tabler="IconX"
            hugeicons="Cancel01Icon"
            phosphor="XIcon"
            remixicon="RiCloseLine"
          ></svg>
        </button>
      }
    </div>
    <ng-content />
  `,
})
class ComboboxInput {
  /** The input's id, which a `<label for>` names it by. */
  readonly id = input<string>()
  /** Whether the input must be filled for its form to submit. */
  readonly required = input(false, { transform: booleanAttribute })
  readonly placeholder = input<string>()
  readonly showTrigger = input(true, { transform: booleanAttribute })
  readonly showClear = input(false, { transform: booleanAttribute })
  /** The clear button's name, which a screen reader announces: "Clear". */
  readonly clearLabel = input<string | undefined>()
  protected readonly labels = injectLabels("combobox")
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly ariaInvalid = input<string | boolean | undefined>(undefined, {
    alias: "aria-invalid",
  })
  readonly sx = input<SxInput>()
  protected readonly state = useCombobox()
  protected readonly inContent = inject(IN_CONTENT, { optional: true }) ?? false
  protected readonly chevron = combobox.triggerIcon
  protected readonly control = [inputStyle, inputGroup.input] as SxInput
  protected readonly triggerLook = [
    button({ variant: "ghost", size: "default" }),
    inputGroup.button({ size: "icon-xs" }),
    combobox.trigger,
  ] as SxInput
  protected readonly clearLook = [
    button({ variant: "ghost", size: "default" }),
    inputGroup.button({ size: "icon-xs" }),
  ] as SxInput
  protected readonly part = computed(() =>
    partSx([inputGroup.root, combobox.input], this.sx())
  )

  constructor() {
    const host = hostElement()
    this.state.inputDisabled.set(this.disabled)
    // The input's group places the popup, as Base UI's does; in the popup the trigger does.
    if (!this.inContent) this.state.anchorTo("input", host)
    // ui-sdk puts the hidden fields a form submits through (a textarea for the value) right after
    // the input it first meets, inside the group, which reads a textarea among its children as its
    // own control and grows to fit it: they go after the group instead, still in its form.
    afterNextRender(() => {
      const held: Element[] = []
      let next = host.querySelector(CONTROL)?.nextElementSibling
      while (next?.matches(FORM_FIELDS)) {
        held.push(next)
        next = next.nextElementSibling
      }
      host.after(...held)
    })
  }
}

/** ui-sdk's room on the popup, under names its descendants inherit. */
const ROOM = {
  "--uisdk-available-height": "var(--available-height)",
  "--uisdk-available-width": "var(--available-width)",
}

/**
 * What opens below it: `<div kuiComboboxContent>`, placed with Base UI's props, against the chips,
 * the input's group or the trigger. ui-sdk's content is structural (in the page only while open)
 * and places itself, with no positioner, in the top layer: the part draws it around the caller's
 * content, in the body, as Base UI's portal puts it, the positioner's styles joining the content's.
 * Its own element stays where it was written, drawing nothing, and the `dir` its caller writes on
 * it goes to the content. ui-sdk's room (`--available-height`, `--available-width`) is not
 * inherited, so the content hands it on to the list under names that are; and it marks the content
 * `data-empty` while nothing matches, as Base UI's popup is, which the empty message reads.
 */
@Component({
  selector: "[kuiComboboxContent]",
  imports: [KeepSlot, UiComboboxContent],
  providers: [provideSxPart(), { provide: IN_CONTENT, useValue: true }],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <ng-template
      uiComboboxContent
      [side]="side()"
      [align]="align()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [anchor]="state.anchor()"
      [container]="container"
    >
      <div
        kuiSlot="combobox-content"
        [attr.data-chips]="String(state.chips())"
        [attr.data-empty]="state.empty() ? '' : null"
        [attr.dir]="host.getAttribute('dir')"
        [attr.data-lang]="host.getAttribute('data-lang')"
        [class]="part().class"
        [style]="style()"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
class ComboboxContent {
  readonly side = input<ComboboxContentProps["side"]>("bottom")
  readonly align = input<ComboboxContentProps["align"]>("start")
  readonly sideOffset = input(6, { transform: numberAttribute })
  readonly alignOffset = input(0, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly state = useCombobox()
  protected readonly String = String
  protected readonly host = hostElement()
  protected readonly container = popupContainer()
  protected readonly part = computed(() =>
    partSx(
      [menuPositioner, popupMotion, menuSurface, combobox.content],
      this.sx()
    )
  )
  protected readonly style = computed(() => ({
    ...ROOM,
    ...this.part().style,
  }))
}

/**
 * What it says while nothing matches: ui-sdk's empty part (`role="status"`), which keeps its
 * message out of the page until then; its own element draws nothing.
 */
@Component({
  selector: "[kuiComboboxEmpty]",
  imports: [KeepSlot, UiComboboxEmpty],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiComboboxEmpty
      kuiSlot="combobox-empty"
      [class]="part().class"
      [style]="part().style"
    >
      <ng-content />
    </div>
  `,
})
class ComboboxEmpty {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(combobox.empty, this.sx()))
  private readonly empty = viewChild.required(UiComboboxEmpty)

  constructor() {
    const state = useCombobox()
    effect(() => state.empty.set(this.empty().state().empty))
    inject(DestroyRef).onDestroy(() => state.empty.set(false))
  }
}

/**
 * The items: `<div kuiComboboxList><ng-template let-item>…</ng-template></div>`, ui-sdk's list,
 * each of the root's items drawn; ui-sdk hides those that do not match what is typed.
 */
@Component({
  selector: "[kuiComboboxList]",
  imports: [NgTemplateOutlet],
  providers: [provideSxPart()],
  hostDirectives: [UiComboboxList],
  host: {
    "[attr.data-empty]": "state.empty() ? '' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `@for (item of state.items(); track $index) {
    <ng-container
      [ngTemplateOutlet]="template()"
      [ngTemplateOutletContext]="{ $implicit: item, index: $index }"
    />
  }`,
})
class ComboboxList {
  readonly sx = input<SxInput>()
  protected readonly state = useCombobox()
  protected readonly template = contentChild.required(TemplateRef)
  protected readonly part = computed(() => partSx(combobox.list, this.sx()))

  constructor() {
    keepSlot("combobox-list")
  }
}

/** A group of items: `<div kuiComboboxGroup [items]="group.items">`, hidden while none is shown. */
@Directive({
  selector: "[kuiComboboxGroup]",
  providers: [
    provideSxPart(),
    { provide: COMBOBOX_GROUP, useFactory: () => inject(ComboboxGroup).items },
  ],
  hostDirectives: [UiComboboxGroup],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ComboboxGroup {
  readonly items = input<readonly unknown[]>([])
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    keepSlot("combobox-group")
  }
}

/** A group's items: `<ng-template kuiComboboxCollection let-item>…</ng-template>`, no element of its own. */
@Directive({ selector: "ng-template[kuiComboboxCollection]" })
class ComboboxCollection {
  constructor() {
    const items = inject(COMBOBOX_GROUP)
    const template = inject(TemplateRef)
    const container = inject(ViewContainerRef)
    effect(() => {
      const all = items()
      untracked(() => {
        container.clear()
        all.forEach((item, index) => {
          container.createEmbeddedView(template, { $implicit: item, index })
        })
      })
    })
  }
}

/** A group's name: inside its `ComboboxGroup`, ui-sdk's group label, which names the group. */
@Directive({
  selector: "[kuiComboboxLabel]",
  providers: [provideSxPart()],
  hostDirectives: [UiComboboxGroupLabel],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ComboboxLabel {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([menuLabel, combobox.label], this.sx())
  )

  constructor() {
    keepSlot("combobox-label")
  }
}

/**
 * An item: `<div kuiComboboxItem [value]="item">`, the item itself as the combobox's `items` hold
 * it, ui-sdk's item (`role="option"`, `data-highlighted`, `data-selected`). It is given the root's
 * label of its value as its `label`, which typing matches, as Base UI's `itemToStringLabel` names
 * it. Its check shows while it is chosen, read from the item's state: ui-sdk's indicator part
 * writes a slot of its own, which Base UI's does not.
 */
@Component({
  selector: "[kuiComboboxItem]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  hostDirectives: [
    { directive: UiComboboxItem, inputs: ["value", "disabled"] },
  ],
  host: { "[class]": "part().class", "[style]": "part().style" },
  template: `
    <ng-content />
    @if (item.state().selected) {
      <span aria-hidden="true" [sx]="indicator">
        <svg
          iconPlaceholder
          lucide="CheckIcon"
          tabler="IconCheck"
          hugeicons="Tick02Icon"
          phosphor="CheckIcon"
          remixicon="RiCheckLine"
        ></svg>
      </span>
    }
  `,
})
class ComboboxItem implements OnInit {
  readonly sx = input<SxInput>()
  protected readonly item = inject(UiComboboxItem)
  protected readonly indicator = [menuIndicator, combobox.indicator] as SxInput
  protected readonly part = computed(() =>
    partSx([menuRowBase, menuCheckableRowPadding, combobox.item], this.sx())
  )
  private readonly state = useCombobox()
  private readonly feed = feedHostInput(this.item.label, () =>
    this.state.label(this.item.value())
  )

  constructor() {
    keepSlot("combobox-item")
  }

  ngOnInit() {
    this.feed()
  }
}

/** A line between groups. */
@Directive({
  selector: "[kuiComboboxSeparator]",
  providers: [provideSxPart()],
  hostDirectives: [UiComboboxSeparator],
  host: {
    "data-orientation": "horizontal",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class ComboboxSeparator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(menuSeparator, this.sx()))

  constructor() {
    keepSlot("combobox-separator")
  }
}

/** A multiple combobox's chips and its input, ui-sdk's chips, which the popup is placed against. */
@Directive({
  selector: "[kuiComboboxChips]",
  providers: [provideSxPart()],
  hostDirectives: [UiComboboxChips],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ComboboxChips {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(combobox.chips, this.sx()))

  constructor() {
    keepSlot("combobox-chips")
    const state = useCombobox()
    state.chips.set(true)
    state.anchorTo("chips", hostElement())
  }
}

/**
 * A chosen item: `<div kuiComboboxChip [value]="item">`, ui-sdk's chip, with its remove button.
 * ui-sdk's chip needs its value, which a caller may leave out (in a `ComboboxValue`, where the
 * chosen item at the chip's place is its value), so it is drawn here, inside an element that draws
 * nothing.
 */
@Component({
  selector: "[kuiComboboxChip]",
  imports: [IconPlaceholder, KeepSlot, UiComboboxChip, UiComboboxChipRemove],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiComboboxChip
      kuiSlot="combobox-chip"
      [value]="chipValue()"
      [class]="part().class"
      [style]="part().style"
    >
      <ng-content />
      @if (showRemove()) {
        <button
          uiComboboxChipRemove
          kuiSlot="combobox-chip-remove"
          type="button"
          [class]="remove"
        >
          <svg
            iconPlaceholder
            lucide="XIcon"
            tabler="IconX"
            hugeicons="Cancel01Icon"
            phosphor="XIcon"
            remixicon="RiCloseLine"
          ></svg>
        </button>
      }
    </div>
  `,
})
class ComboboxChip {
  readonly value = input<unknown>()
  readonly showRemove = input(true, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly remove = partSx(
    [button({ variant: "ghost", size: "icon-xs" }), combobox.chipRemove],
    undefined
  ).class
  protected readonly part = computed(() => partSx(combobox.chip, this.sx()))
  private readonly drawnIn = inject(ComboboxValue, { optional: true })
  protected readonly chipValue = computed(
    () => this.value() ?? this.drawnIn?.valueOf(this)
  )

  constructor() {
    this.drawnIn?.draw(this)
  }
}

/** The chips' input, ui-sdk's input, which filters and opens the list. */
@Directive({
  selector: "input[kuiComboboxChipsInput]",
  providers: [provideSxPart()],
  hostDirectives: [UiComboboxInput],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ComboboxChipsInput {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(combobox.chipInput, this.sx())
  )

  constructor() {
    keepSlot("combobox-chip-input")
  }
}

export {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
}
