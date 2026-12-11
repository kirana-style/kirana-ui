/**
 * Menubar on ui-sdk's (`uiMenubar`), as React's is ui-sdk's menubar over its menu: `<div kuiMenubar>`
 * around a `<ng-container kuiMenubarMenu>` per menu, each a ui-sdk menu (`uiMenu`), which joins the
 * bar around it, with a trigger and its content. The bar's keys, its one tab stop and the pointer
 * moving from one open menu to the next are ui-sdk's. Its rows are DropdownMenu's with
 * `menubar.styles.ts` laid over them; its popups are DropdownMenu's own content parts, under the
 * menubar's slots; its checkbox and radio rows are Base UI's own, the check at the start. Each part
 * takes its ui-sdk part as a host directive.
 */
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
import {
  Menu as UiMenu,
  MenuCheckboxItem as UiMenuCheckboxItem,
  MenuGroup as UiMenuGroup,
  MenuGroupLabel as UiMenuGroupLabel,
  MenuItem as UiMenuItem,
  MenuRadioGroup as UiMenuRadioGroup,
  MenuRadioItem as UiMenuRadioItem,
  MenuSeparator as UiMenuSeparator,
  MenuSub as UiMenuSub,
  MenuSubTrigger as UiMenuSubTrigger,
  MenuTrigger as UiMenuTrigger,
} from "@ui-sdk/angular/menu"
import type { MenuContentProps } from "@ui-sdk/angular/menu"
import { Menubar as UiMenubar } from "@ui-sdk/angular/menubar"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { dropdownMenu } from "../../../styles/dropdown-menu.styles"
import {
  menuLabel,
  menuLabelWeight,
  menuRowBase,
  menuRowDestructive,
  menuRowPadding,
  menuSeparator,
  menuShortcut,
} from "../../../styles/menu.styles"
import { menubar } from "../../../styles/menubar.styles"
import {
  DROPDOWN_MENU_SLOT,
  DropdownMenuContent,
  DropdownMenuSubContent,
} from "./dropdown-menu"

let next = 0

/** DropdownMenu's parts drawn by a menubar's: their slots are the menubar's (`menubar-content` …). */
const menubarSlot = { provide: DROPDOWN_MENU_SLOT, useValue: "menubar" }

/** The bar: `<div kuiMenubar>`, ui-sdk's `role="menubar"`. */
@Directive({
  selector: "[kuiMenubar]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenubar],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class Menubar {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(menubar.root, this.sx()))

  constructor() {
    keepSlot("menubar")
  }
}

/** One of its menus: `<ng-container kuiMenubarMenu>` around its trigger and content. */
@Directive({
  selector: "[kuiMenubarMenu]",
  hostDirectives: [
    {
      directive: UiMenu,
      inputs: ["open", "defaultOpen"],
      outputs: ["openChange"],
    },
  ],
})
class MenubarMenu {}

/** Upstream's portal, a pass-through here: the content renders into the body itself. */
@Directive({ selector: "[kuiMenubarPortal]" })
class MenubarPortal {}

/** A menu's button in the bar. */
@Directive({
  selector: "[kuiMenubarTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuTrigger],
  host: {
    type: "button",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class MenubarTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(menubar.trigger, this.sx()))

  constructor() {
    // Over the slot of a part on the same element, as Base UI keeps a trigger's own on the
    // element it renders.
    keepSlot("menubar-trigger", { wins: true })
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
 * A menu's content, below its trigger: DropdownMenu's, a little further out, and under the
 * menubar's slot (`menubar-content`). DropdownMenu's content draws ui-sdk's structural content in
 * the body; the part hands it the caller's children, its placement, its direction and its
 * language. Its own element stays where it was written, drawing nothing.
 */
@Component({
  selector: "[kuiMenubarContent]",
  imports: [DropdownMenuContent],
  providers: [provideSxPart(), menubarSlot],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <div
      kuiDropdownMenuContent
      [side]="side()"
      [align]="align()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [attr.dir]="attr('dir')"
      [attr.data-lang]="attr('data-lang')"
      [sx]="content()"
    >
      <ng-content />
    </div>
  `,
})
class MenubarContent {
  readonly side = input<MenuContentProps["side"]>("bottom")
  readonly align = input<MenuContentProps["align"]>("start")
  readonly sideOffset = input(8, { transform: numberAttribute })
  readonly alignOffset = input(-4, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly attr = carried(inject(ElementRef).nativeElement)
  protected readonly content = computed(
    () => [menubar.content, this.sx()] as SxInput
  )
}

/** A group of items, named by its label. */
@Directive({
  selector: "[kuiMenubarGroup]",
  hostDirectives: [UiMenuGroup],
})
class MenubarGroup {
  constructor() {
    keepSlot("menubar-group")
  }
}

/** A group's label: inside its `MenubarGroup` or `MenubarRadioGroup`, as Base UI's. */
@Directive({
  selector: "[kuiMenubarLabel]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuGroupLabel],
  host: {
    "[attr.data-inset]": "inset() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class MenubarLabel {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([menuLabel, menuLabelWeight, menubar.label], this.sx())
  )

  constructor() {
    keepSlot("menubar-label")
  }
}

/** An item: `<div kuiMenubarItem (click)="…">`, `variant="destructive"`, `inset`, `disabled`. */
@Directive({
  selector: "[kuiMenubarItem]",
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
class MenubarItem {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly variant = input<"default" | "destructive">("default")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(
      [
        menuRowBase,
        menuRowPadding,
        this.variant() === "destructive" ? menuRowDestructive : undefined,
        menubar.item,
        menubar.inset,
      ],
      this.sx()
    )
  )

  constructor() {
    keepSlot("menubar-item")
  }
}

/**
 * An item that turns on and off: `[(checked)]` or `defaultChecked`; it leaves the menu open.
 * ui-sdk's checkbox item needs a `value` naming it within the menu, which Base UI's does not and
 * which a host directive cannot be given: the part draws ui-sdk's item inside its own element,
 * which draws nothing, with a value of its own. Its check shows while the item is checked, read
 * from the item's state: ui-sdk's indicator part writes a slot of its own, which Base UI's does not.
 */
@Component({
  selector: "[kuiMenubarCheckboxItem]",
  imports: [IconPlaceholder, KeepSlot, SxDirective, UiMenuCheckboxItem],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiMenuCheckboxItem
      #item="uiMenuCheckboxItem"
      kuiSlot="menubar-checkbox-item"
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
      <span [sx]="indicator">
        @if (item.state().checked) {
          <span aria-hidden="true">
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
class MenubarCheckboxItem {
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
  protected readonly value = `kui-menubar-checkbox-item-${next++}`
  protected readonly indicator = menubar.indicator
  protected readonly part = computed(() =>
    partSx([menuRowBase, menubar.checkableRow, menubar.checkboxRow], this.sx())
  )
}

/** Radio items, one chosen: `[(value)]` or `defaultValue`. */
@Directive({
  selector: "[kuiMenubarRadioGroup]",
  hostDirectives: [
    {
      directive: UiMenuRadioGroup,
      inputs: ["value", "defaultValue"],
      outputs: ["valueChange"],
    },
  ],
})
class MenubarRadioGroup {
  constructor() {
    keepSlot("menubar-radio-group")
  }
}

/**
 * One of its items: `<div kuiMenubarRadioItem value="andy">`; it leaves the menu open. Its check
 * shows while the item is chosen, read from the item's state: ui-sdk's indicator part writes a slot
 * of its own, which Base UI's does not.
 */
@Component({
  selector: "[kuiMenubarRadioItem]",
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
    <span [sx]="indicator">
      @if (item.state().checked) {
        <span aria-hidden="true">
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
class MenubarRadioItem {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly item = inject(UiMenuRadioItem)
  protected readonly indicator = menubar.indicator
  protected readonly part = computed(() =>
    partSx([menuRowBase, menubar.checkableRow], this.sx())
  )

  constructor() {
    keepSlot("menubar-radio-item")
  }
}

/** A line between groups. */
@Directive({
  selector: "[kuiMenubarSeparator]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuSeparator],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class MenubarSeparator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([menuSeparator, menubar.separator], this.sx())
  )

  constructor() {
    keepSlot("menubar-separator")
  }
}

/** An item's keyboard shortcut, at its end: `<span kuiMenubarShortcut>⌘S</span>`. */
@Directive({
  selector: "[kuiMenubarShortcut]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "menubar-shortcut",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class MenubarShortcut {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(menuShortcut, this.sx()))
}

/** A menu inside the menu: `<ng-container kuiMenubarSub>` around its trigger and content. */
@Directive({
  selector: "[kuiMenubarSub]",
  hostDirectives: [UiMenuSub],
})
class MenubarSub {}

/** The item that opens a submenu, with its chevron. */
@Component({
  selector: "[kuiMenubarSubTrigger]",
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
class MenubarSubTrigger {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly icon = dropdownMenu.subTriggerIcon
  protected readonly part = computed(() =>
    partSx(
      [menuRowBase, menuRowPadding, dropdownMenu.subTrigger, menubar.inset],
      this.sx()
    )
  )

  constructor() {
    keepSlot("menubar-sub-trigger")
  }
}

/**
 * A submenu, beside its trigger: DropdownMenu's, under the menubar's slot
 * (`menubar-sub-content`), drawn as the content is.
 */
@Component({
  selector: "[kuiMenubarSubContent]",
  imports: [DropdownMenuSubContent],
  providers: [provideSxPart(), menubarSlot],
  host: {
    style: "display: contents",
    "[attr.align]": "null",
  },
  template: `
    <div
      kuiDropdownMenuSubContent
      [side]="side()"
      [align]="align()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [attr.dir]="attr('dir')"
      [attr.data-lang]="attr('data-lang')"
      [sx]="content()"
    >
      <ng-content />
    </div>
  `,
})
class MenubarSubContent {
  readonly side = input<MenuContentProps["side"]>("inline-end")
  readonly align = input<MenuContentProps["align"]>("start")
  readonly sideOffset = input(0, { transform: numberAttribute })
  readonly alignOffset = input(-3, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly attr = carried(inject(ElementRef).nativeElement)
  protected readonly content = computed(
    () => [menubar.subContent, this.sx()] as SxInput
  )
}

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarPortal,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
}
