import {
  Component,
  Directive,
  ElementRef,
  HostAttributeToken,
  InjectionToken,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
} from "@angular/core"
import {
  Menu as UiMenu,
  MenuCheckboxItem as UiMenuCheckboxItem,
  MenuContent as UiMenuContent,
  MenuGroup as UiMenuGroup,
  MenuGroupLabel as UiMenuGroupLabel,
  MenuItem as UiMenuItem,
  MenuRadioGroup as UiMenuRadioGroup,
  MenuRadioItem as UiMenuRadioItem,
  MenuSeparator as UiMenuSeparator,
  MenuSub as UiMenuSub,
  MenuSubContent as UiMenuSubContent,
  MenuSubTrigger as UiMenuSubTrigger,
  MenuTrigger as UiMenuTrigger,
} from "@ui-sdk/angular/menu"
import type { MenuContentProps } from "@ui-sdk/angular/menu"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { keepSlot, popupContainer } from "../../../lib/angular/uisdk-slot"
import { dropdownMenu } from "../../../styles/dropdown-menu.styles"
import {
  menuCheckableRowPadding,
  menuIndicator,
  menuLabel,
  menuLabelWeight,
  menuPositioner,
  menuRowBase,
  menuRowDestructive,
  menuRowPadding,
  menuSeparator,
  menuShortcut,
  menuSurface,
} from "../../../styles/menu.styles"
import { popupMotion } from "../../../styles/overlay.styles"

let next = 0

/**
 * The name every part's slot starts with: `dropdown-menu` (`dropdown-menu-item` …). A menubar
 * built from these parts provides its own (`menubar`), so its rows keep the menubar's slots, as
 * React's menubar hands each part its `data-slot`.
 */
const DROPDOWN_MENU_SLOT = new InjectionToken<string>("DROPDOWN_MENU_SLOT", {
  factory: () => "dropdown-menu",
})

/** `keepSlot` for one of the parts: `keepMenuSlot("item")` keeps `dropdown-menu-item`. */
function keepMenuSlot(part: string, options?: { wins?: boolean | undefined }) {
  keepSlot(`${inject(DROPDOWN_MENU_SLOT)}-${part}`, options)
}

/** `keepMenuSlot` for an element a part's template draws: `<div kuiMenuSlot="content">`. */
@Directive({ selector: "[kuiMenuSlot]" })
class MenuSlot {
  constructor() {
    keepMenuSlot(inject(new HostAttributeToken("kuiMenuSlot")))
  }
}

/**
 * A menu opened from a button: `<ng-container kuiDropdownMenu>` around its trigger and content,
 * drawing no element, as Base UI's root: ui-sdk's menu (`uiMenu`), its `[(open)]` and
 * `defaultOpen` its own. Each part takes its ui-sdk part as a host directive.
 */
@Directive({
  selector: "[kuiDropdownMenu]",
  hostDirectives: [
    {
      directive: UiMenu,
      inputs: ["open", "defaultOpen"],
      outputs: ["openChange"],
    },
  ],
})
class DropdownMenu {}

/** Upstream's portal, a pass-through here: ui-sdk's content renders into the body itself. */
@Directive({ selector: "[kuiDropdownMenuPortal]" })
class DropdownMenuPortal {}

/** The button that opens it. */
@Directive({
  selector: "[kuiDropdownMenuTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DropdownMenuTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kui…Trigger>`), as Base UI
    // keeps a trigger's own on the element it renders.
    keepMenuSlot("trigger", { wins: true })
  }
}

/**
 * What a content's own element carries that its popup, drawn in the body, needs: the reading
 * direction and the language the caller wrote on it (`[attr.dir]`, `[attr.data-lang]`).
 */
function carried(element: HTMLElement) {
  return (name: "dir" | "data-lang") => element.getAttribute(name)
}

/**
 * Base UI's `align` for ui-sdk's content. Base UI's positioner, in the body, lines the menu up by
 * the screen's sides while the popup inside it takes the caller's direction, so `end` is the
 * trigger's right edge in either direction; ui-sdk's content is both and reads `start` and `end`
 * in its own direction. Above or below a right-to-left content they are swapped back.
 */
function screenAlign(
  side: MenuContentProps["side"],
  align: MenuContentProps["align"],
  dir: string | null
): MenuContentProps["align"] {
  if (dir !== "rtl" || (side !== "top" && side !== "bottom")) return align
  return align === "start" ? "end" : align === "end" ? "start" : align
}

/**
 * The menu: `<div kuiDropdownMenuContent align="end">`, below its trigger and aligned to its start.
 * ui-sdk's content is structural (in the page only while open) and places itself, with no
 * positioner, in the top layer: the part draws it around the caller's content, in the body, as
 * Base UI's portal puts it, the positioner's styles joining the content's. Its own element stays
 * where it was written, drawing nothing.
 */
@Component({
  selector: "[kuiDropdownMenuContent]",
  imports: [MenuSlot, UiMenuContent],
  providers: [provideSxPart()],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <ng-template
      uiMenuContent
      [side]="side()"
      [align]="placed()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [container]="container"
    >
      <div
        kuiMenuSlot="content"
        [attr.dir]="attr('dir')"
        [attr.data-lang]="attr('data-lang')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
class DropdownMenuContent {
  readonly side = input<MenuContentProps["side"]>("bottom")
  readonly align = input<MenuContentProps["align"]>("start")
  readonly sideOffset = input(4, { transform: numberAttribute })
  readonly alignOffset = input(0, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly attr = carried(inject(ElementRef).nativeElement)
  protected readonly placed = () =>
    screenAlign(this.side(), this.align(), this.attr("dir"))
  protected readonly container = popupContainer()
  protected readonly part = computed(() =>
    partSx(
      [menuPositioner, popupMotion, menuSurface, dropdownMenu.content],
      this.sx()
    )
  )
}

/** A group of items, named by its label. */
@Directive({
  selector: "[kuiDropdownMenuGroup]",
  hostDirectives: [UiMenuGroup],
})
class DropdownMenuGroup {
  constructor() {
    keepMenuSlot("group")
  }
}

/** A group's label: inside its `DropdownMenuGroup` or `DropdownMenuRadioGroup`, as Base UI's. */
@Directive({
  selector: "[kuiDropdownMenuLabel]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuGroupLabel],
  host: {
    "[attr.data-inset]": "inset() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class DropdownMenuLabel {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([menuLabel, menuLabelWeight], this.sx())
  )

  constructor() {
    keepMenuSlot("label")
  }
}

/** An item: `<div kuiDropdownMenuItem (click)="…">`, `variant="destructive"`, `inset`, `disabled`. */
@Directive({
  selector: "[kuiDropdownMenuItem]",
  providers: [provideSxPart()],
  hostDirectives: [
    // `closeOnClick`: whether a press closes the menu, Base UI's name for ui-sdk's `closeOnSelect`.
    {
      directive: UiMenuItem,
      inputs: ["disabled", "closeOnSelect: closeOnClick"],
    },
  ],
  host: {
    "[attr.data-inset]": "inset() ? 'true' : null",
    "[attr.data-variant]": "variant()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class DropdownMenuItem {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly variant = input<"default" | "destructive">("default")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(
      [
        menuRowBase,
        menuRowPadding,
        this.variant() === "destructive" ? menuRowDestructive : undefined,
      ],
      this.sx()
    )
  )

  constructor() {
    keepMenuSlot("item")
  }
}

/** A menu inside the menu: `<ng-container kuiDropdownMenuSub>` around its trigger and content. */
@Directive({
  selector: "[kuiDropdownMenuSub]",
  hostDirectives: [UiMenuSub],
})
class DropdownMenuSub {}

/** The item that opens a submenu, with its chevron. */
@Component({
  selector: "[kuiDropdownMenuSubTrigger]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  hostDirectives: [UiMenuSubTrigger],
  host: {
    "[attr.data-inset]": "inset() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <ng-content />
    <svg
      iconPlaceholder
      lucide="ChevronRightIcon"
      tabler="IconChevronRight"
      hugeicons="ArrowRight01Icon"
      phosphor="CaretRightIcon"
      remixicon="RiArrowRightSLine"
      [sx]="icon"
    ></svg>
  `,
})
class DropdownMenuSubTrigger {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly icon = dropdownMenu.subTriggerIcon
  protected readonly part = computed(() =>
    partSx([menuRowBase, menuRowPadding, dropdownMenu.subTrigger], this.sx())
  )

  constructor() {
    keepMenuSlot("sub-trigger")
  }
}

/**
 * A submenu, beside its trigger: drawn as the content is. ui-sdk renders a submenu inside its
 * parent's popup, in the top layer, where Base UI gives it a portal of its own.
 */
@Component({
  selector: "[kuiDropdownMenuSubContent]",
  imports: [MenuSlot, UiMenuSubContent],
  providers: [provideSxPart()],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <ng-template
      uiMenuSubContent
      [side]="side()"
      [align]="placed()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
    >
      <div
        kuiMenuSlot="sub-content"
        [attr.dir]="attr('dir')"
        [attr.data-lang]="attr('data-lang')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
class DropdownMenuSubContent {
  readonly side = input<MenuContentProps["side"]>("inline-end")
  readonly align = input<MenuContentProps["align"]>("start")
  readonly sideOffset = input(0, { transform: numberAttribute })
  readonly alignOffset = input(-3, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly attr = carried(inject(ElementRef).nativeElement)
  protected readonly placed = () =>
    screenAlign(this.side(), this.align(), this.attr("dir"))
  protected readonly part = computed(() =>
    partSx(
      [
        menuPositioner,
        popupMotion,
        menuSurface,
        dropdownMenu.content,
        dropdownMenu.subContent,
      ],
      this.sx()
    )
  )
}

/**
 * An item that turns on and off: `[(checked)]` or `defaultChecked`; it leaves the menu open.
 * ui-sdk's checkbox item needs a `value` naming it within the menu, which Base UI's does not and
 * which a host directive cannot be given: the part draws ui-sdk's item inside its own element,
 * which draws nothing, with a value of its own. Its check shows while the item is checked, read
 * from the item's state: ui-sdk's indicator part writes a slot of its own, which Base UI's does not.
 */
@Component({
  selector: "[kuiDropdownMenuCheckboxItem]",
  imports: [IconPlaceholder, MenuSlot, SxDirective, UiMenuCheckboxItem],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiMenuCheckboxItem
      #item="uiMenuCheckboxItem"
      kuiMenuSlot="checkbox-item"
      [value]="value"
      [checked]="checked()"
      [defaultChecked]="defaultChecked()"
      [disabled]="disabled()"
      [closeOnSelect]="closeOnClick()"
      (checkedChange)="checkedChange.emit($event)"
      [attr.data-inset]="inset() ? 'true' : null"
      [class]="part().class"
      [style]="part().style"
    >
      <span
        [attr.data-slot]="slot + '-checkbox-item-indicator'"
        [sx]="indicator"
      >
        @if (item.state().checked) {
          <span>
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
      </span>
      <ng-content />
    </div>
  `,
})
class DropdownMenuCheckboxItem {
  /** Whether it is checked, held by the caller: also a bare `checked`, as Base UI's. */
  readonly checked = input(undefined, {
    transform: (value: unknown) =>
      value === undefined ? undefined : booleanAttribute(value),
  })
  readonly defaultChecked = input(undefined, {
    transform: (value: unknown) =>
      value === undefined ? undefined : booleanAttribute(value),
  })
  readonly disabled = input(undefined, {
    transform: (value: unknown) =>
      value === undefined ? undefined : booleanAttribute(value),
  })
  /** Whether a press closes the menu, Base UI's name for ui-sdk's `closeOnSelect`. */
  readonly closeOnClick = input(undefined, {
    transform: (value: unknown) =>
      value === undefined ? undefined : booleanAttribute(value),
  })
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  readonly checkedChange = output<boolean>()
  protected readonly value = `kui-menu-checkbox-item-${next++}`
  protected readonly slot = inject(DROPDOWN_MENU_SLOT)
  protected readonly indicator = menuIndicator
  protected readonly part = computed(() =>
    partSx([menuRowBase, menuCheckableRowPadding], this.sx())
  )
}

/** Radio items, one chosen: `[(value)]` or `defaultValue`. */
@Directive({
  selector: "[kuiDropdownMenuRadioGroup]",
  hostDirectives: [
    {
      directive: UiMenuRadioGroup,
      inputs: ["value", "defaultValue"],
      outputs: ["valueChange"],
    },
  ],
})
class DropdownMenuRadioGroup {
  constructor() {
    keepMenuSlot("radio-group")
  }
}

/**
 * One of its items: `<div kuiDropdownMenuRadioItem value="top">`; it leaves the menu open. Its
 * check shows while the item is chosen, read from the item's state: ui-sdk's indicator part writes
 * a slot of its own, which Base UI's does not.
 */
@Component({
  selector: "[kuiDropdownMenuRadioItem]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  hostDirectives: [
    {
      directive: UiMenuRadioItem,
      inputs: ["value", "disabled", "closeOnSelect: closeOnClick"],
    },
  ],
  host: {
    "[attr.data-inset]": "inset() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <span [attr.data-slot]="slot + '-radio-item-indicator'" [sx]="indicator">
      @if (item.state().checked) {
        <span>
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
    </span>
    <ng-content />
  `,
})
class DropdownMenuRadioItem {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly item = inject(UiMenuRadioItem)
  protected readonly slot = inject(DROPDOWN_MENU_SLOT)
  protected readonly indicator = menuIndicator
  protected readonly part = computed(() =>
    partSx([menuRowBase, menuCheckableRowPadding], this.sx())
  )

  constructor() {
    keepMenuSlot("radio-item")
  }
}

/** A line between groups. */
@Directive({
  selector: "[kuiDropdownMenuSeparator]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuSeparator],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DropdownMenuSeparator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(menuSeparator, this.sx()))

  constructor() {
    keepMenuSlot("separator")
  }
}

/** An item's keyboard shortcut, at its end: `<span kuiDropdownMenuShortcut>⌘S</span>`. */
@Directive({
  selector: "[kuiDropdownMenuShortcut]",
  providers: [provideSxPart()],
  host: {
    "[attr.data-slot]": "slot",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class DropdownMenuShortcut {
  readonly sx = input<SxInput>()
  protected readonly slot = `${inject(DROPDOWN_MENU_SLOT)}-shortcut`
  protected readonly part = computed(() => partSx(menuShortcut, this.sx()))
}

export {
  DROPDOWN_MENU_SLOT,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
}
