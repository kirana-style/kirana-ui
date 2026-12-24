import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
} from "@angular/core"
import type { OnInit } from "@angular/core"
import {
  Select as UiSelect,
  SelectContent as UiSelectContent,
  SelectGroup as UiSelectGroup,
  SelectGroupLabel as UiSelectGroupLabel,
  SelectItem as UiSelectItem,
  SelectItemIndicator as UiSelectItemIndicator,
  SelectItemText as UiSelectItemText,
  SelectList as UiSelectList,
  SelectScrollDownArrow as UiSelectScrollDownArrow,
  SelectScrollUpArrow as UiSelectScrollUpArrow,
  SelectSeparator as UiSelectSeparator,
  SelectTrigger as UiSelectTrigger,
  SelectValue as UiSelectValue,
} from "@ui-sdk/angular/select"
import type { SelectContentProps } from "@ui-sdk/angular/select"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { feedHostInput } from "../../../lib/angular/host-input"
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
import { select } from "../../../styles/select.styles"

/** An entry of a select's `items`, as Base UI takes them: the one whose value is `null` is the placeholder. */
export type SelectEntry = {
  label: string
  value: unknown
  disabled?: boolean | undefined
}

/**
 * A select: `<ng-container kuiSelect [items]="fruits" [(value)]="fruit">` around its trigger and
 * content, drawing no element, as Base UI's root: ui-sdk's (`uiSelect`), its `disabled` and
 * `multiple` its own. Its `value`, `defaultValue` and `valueChange` are a list with `multiple`,
 * as Base UI's and ui-sdk's are. `items` are Base UI's: a `{ label, value }` list, whose entry
 * with a `null` value is the placeholder, which ui-sdk takes as its `placeholder` and the rest as
 * its `items`, naming the chosen value before the list first opens; without them the items' own
 * text names the value once the list has drawn them. Each part takes its ui-sdk part as a host
 * directive.
 */
@Directive({
  selector: "[kuiSelect]",
  hostDirectives: [{ directive: UiSelect, inputs: ["disabled", "multiple"] }],
})
class Select implements OnInit {
  readonly items = input<readonly SelectEntry[] | undefined>()
  readonly value = input<unknown>(undefined)
  readonly defaultValue = input<unknown>(undefined)
  readonly valueChange = output<unknown>()

  /** The placeholder its `items` give (the entry whose value is `null`). */
  readonly placeholder = computed(
    () => this.items()?.find((item) => item.value === null)?.label
  )

  private readonly root = inject(UiSelect)
  private readonly feeds = [
    feedHostInput(this.root.items, () =>
      this.items()
        ?.filter((item) => item.value !== null)
        .map(({ label, value, disabled }) => ({ label, value, disabled }))
    ),
    feedHostInput(this.root.placeholder, () => this.placeholder()),
    feedHostInput(this.root.value, () => this.value()),
    feedHostInput(this.root.defaultValue, () => this.defaultValue()),
  ]

  constructor() {
    this.root.valueChange.subscribe((value) => this.valueChange.emit(value))
  }

  ngOnInit() {
    for (const write of this.feeds) write()
  }
}

/**
 * The button showing the chosen value, with its chevron: `<button kuiSelectTrigger>` around a
 * `SelectValue`, ui-sdk's trigger (`uiSelectTrigger`, `role="combobox"`). A press, Enter, Space or
 * an arrow key opens the list. A select drawing no element of its own puts the inputs that submit
 * its value after its trigger, ui-sdk's form inputs (`select-form-input`).
 */
@Component({
  selector: "button[kuiSelectTrigger]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  hostDirectives: [UiSelectTrigger],
  host: {
    type: "button",
    "[attr.data-size]": "size()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <ng-content />
    <svg
      iconPlaceholder
      lucide="ChevronDownIcon"
      tabler="IconSelector"
      hugeicons="UnfoldMoreIcon"
      phosphor="CaretDownIcon"
      remixicon="RiArrowDownSLine"
      aria-hidden="true"
      [sx]="icon"
    ></svg>
  `,
})
class SelectTrigger {
  readonly size = input<"sm" | "default">("default")
  readonly sx = input<SxInput>()
  protected readonly icon = select.triggerIcon
  protected readonly part = computed(() => partSx(select.trigger, this.sx()))

  constructor() {
    keepSlot("select-trigger")
  }
}

/**
 * The chosen value's label, or the placeholder: `<span kuiSelectValue placeholder="Pick one">`,
 * ui-sdk's value (`uiSelectValue`, `data-placeholder` while nothing is chosen). Its own content
 * takes the label's place, reading the chosen entry (`#value="kuiSelectValue"`,
 * `value.selected()`) or the chosen values (`value.values()`), as React's takes a function of the
 * value.
 */
@Component({
  selector: "span[kuiSelectValue]",
  exportAs: "kuiSelectValue",
  providers: [provideSxPart()],
  hostDirectives: [{ directive: UiSelectValue, inputs: ["placeholder"] }],
  host: { "[class]": "part().class", "[style]": "part().style" },
  template: `<ng-content>{{ text() }}</ng-content>`,
})
class SelectValue {
  readonly sx = input<SxInput>()
  private readonly root = inject(Select)
  private readonly value = inject(UiSelectValue)
  /** The chosen values, a list (one or none, or a `multiple` select's). */
  readonly values = computed(() => {
    const value = this.value.state().value
    return Array.isArray(value)
      ? value
      : value === null || value === undefined
        ? []
        : [value]
  })
  /** The chosen entry of the select's `items`, or `null`. */
  readonly selected = computed(() => {
    const value = this.value.state().value
    return this.root.items()?.find((item) => item.value === value) ?? null
  })
  protected readonly part = computed(() => partSx(select.value, this.sx()))

  constructor() {
    keepSlot("select-value")
  }

  /**
   * The label: ui-sdk's, from the `items` or the items' own text, else the value itself; the
   * placeholder while nothing is chosen. ui-sdk writes it only into an element left empty.
   */
  protected text() {
    const state = this.value.state()
    if (state.placeholder || !this.values().length)
      return this.value.placeholder() ?? this.root.placeholder() ?? ""
    return state.label || this.values().map(String).join(", ")
  }
}

/**
 * The list: `<div kuiSelectContent>`. As Base UI's by default it opens over its trigger, the chosen
 * item over the trigger's value (ui-sdk's `alignItemWithTrigger`); with that off, or where it does
 * not fit, below the trigger, `side`, `align` and their offsets as Base UI's. ui-sdk's content is
 * structural (in the page only while open) and places itself, with no positioner, in the top
 * layer: the part draws it around the caller's content, in the body, as Base UI's portal puts it,
 * the positioner's styles joining the content's; inside it the scroll arrows around ui-sdk's list,
 * which scrolls, not the popup, whose scroll arrows and edges then stay where they are.
 */
@Component({
  selector: "[kuiSelectContent]",
  imports: [
    IconPlaceholder,
    KeepSlot,
    UiSelectContent,
    UiSelectList,
    UiSelectScrollDownArrow,
    UiSelectScrollUpArrow,
  ],
  providers: [provideSxPart()],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <ng-template
      uiSelectContent
      [side]="side()"
      [align]="align()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [alignItemWithTrigger]="alignItemWithTrigger()"
      [container]="container"
    >
      <div
        kuiSlot="select-content"
        [attr.data-align-trigger]="alignItemWithTrigger()"
        [attr.dir]="host.getAttribute('dir')"
        [attr.data-lang]="host.getAttribute('data-lang')"
        [class]="part().class"
        [style]="part().style"
      >
        <div
          uiSelectScrollUpArrow
          kuiSlot="select-scroll-up-button"
          [class]="scrollUp"
        >
          <svg
            iconPlaceholder
            lucide="ChevronUpIcon"
            tabler="IconChevronUp"
            hugeicons="ArrowUp01Icon"
            phosphor="CaretUpIcon"
            remixicon="RiArrowUpSLine"
          ></svg>
        </div>
        <div uiSelectList kuiSlot="select-list" [class]="list">
          <ng-content />
        </div>
        <div
          uiSelectScrollDownArrow
          kuiSlot="select-scroll-down-button"
          [class]="scrollDown"
        >
          <svg
            iconPlaceholder
            lucide="ChevronDownIcon"
            tabler="IconChevronDown"
            hugeicons="ArrowDown01Icon"
            phosphor="CaretDownIcon"
            remixicon="RiArrowDownSLine"
          ></svg>
        </div>
      </div>
    </ng-template>
  `,
})
class SelectContent {
  readonly side = input<SelectContentProps["side"]>("bottom")
  readonly align = input<SelectContentProps["align"]>("center")
  readonly sideOffset = input(4, { transform: numberAttribute })
  readonly alignOffset = input(0, { transform: numberAttribute })
  readonly alignItemWithTrigger = input(true, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly container = popupContainer()
  protected readonly scrollUp = partSx(
    [select.scrollButton, select.scrollUp],
    undefined
  ).class
  protected readonly scrollDown = partSx(
    [select.scrollButton, select.scrollDown],
    undefined
  ).class
  protected readonly list = partSx(select.list, undefined).class
  protected readonly part = computed(() =>
    partSx(
      [
        menuPositioner,
        popupMotion,
        menuSurface,
        select.content,
        select.popover,
      ],
      this.sx()
    )
  )
}

/** A group of items, named by its label. */
@Directive({
  selector: "[kuiSelectGroup]",
  providers: [provideSxPart()],
  hostDirectives: [UiSelectGroup],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class SelectGroup {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(select.group, this.sx()))

  constructor() {
    keepSlot("select-group")
  }
}

/** A group's label: inside its `SelectGroup`, as Base UI's, ui-sdk's group label, which names the group. */
@Directive({
  selector: "[kuiSelectLabel]",
  providers: [provideSxPart()],
  hostDirectives: [UiSelectGroupLabel],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class SelectLabel {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([menuLabel, select.label], this.sx())
  )

  constructor() {
    keepSlot("select-label")
  }
}

/**
 * An item: `<div kuiSelectItem value="apple">Apple</div>`, ui-sdk's item (`role="option"`,
 * `data-highlighted`, `data-selected`), its text ui-sdk's item text (what the trigger shows once it
 * is chosen and what typing finds) and its check ui-sdk's indicator, in the page while chosen.
 */
@Component({
  selector: "[kuiSelectItem]",
  imports: [
    IconPlaceholder,
    SxDirective,
    UiSelectItemIndicator,
    UiSelectItemText,
  ],
  providers: [provideSxPart()],
  hostDirectives: [{ directive: UiSelectItem, inputs: ["value", "disabled"] }],
  host: { "[class]": "part().class", "[style]": "part().style" },
  template: `
    <div uiSelectItemText [sx]="itemText"><ng-content /></div>
    <span *uiSelectItemIndicator [sx]="indicator">
      <svg
        iconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
      ></svg>
    </span>
  `,
})
class SelectItem {
  readonly sx = input<SxInput>()
  protected readonly itemText = select.itemText
  protected readonly indicator = [menuIndicator, select.indicator] as SxInput
  protected readonly part = computed(() =>
    partSx([menuRowBase, menuCheckableRowPadding, select.item], this.sx())
  )

  constructor() {
    keepSlot("select-item")
  }
}

/** A line between groups. */
@Directive({
  selector: "[kuiSelectSeparator]",
  providers: [provideSxPart()],
  hostDirectives: [UiSelectSeparator],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class SelectSeparator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([menuSeparator, select.separator], this.sx())
  )

  constructor() {
    keepSlot("select-separator")
  }
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
