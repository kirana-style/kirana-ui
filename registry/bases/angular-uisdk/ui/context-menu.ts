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
  MenuContent as UiMenuContent,
  MenuContextTrigger as UiMenuContextTrigger,
  MenuGroup as UiMenuGroup,
  MenuGroupLabel as UiMenuGroupLabel,
  MenuItem as UiMenuItem,
  MenuRadioGroup as UiMenuRadioGroup,
  MenuRadioItem as UiMenuRadioItem,
  MenuSeparator as UiMenuSeparator,
  MenuSub as UiMenuSub,
  MenuSubContent as UiMenuSubContent,
  MenuSubTrigger as UiMenuSubTrigger,
} from "@ui-sdk/angular/menu"
import type { MenuContentProps } from "@ui-sdk/angular/menu"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { contextMenu } from "../../../styles/context-menu.styles"
import {
  menuCheckableRowPadding,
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
 * A menu opened by a right click: `<ng-container kuiContextMenu>` around its trigger and content,
 * drawing no element, as Base UI's root: ui-sdk's menu (`uiMenu`, which a context trigger inside
 * opens at the pointer), its `[(open)]` and `defaultOpen` its own. Each part takes its ui-sdk part
 * as a host directive.
 */
@Directive({
  selector: "[kuiContextMenu]",
  hostDirectives: [
    {
      directive: UiMenu,
      inputs: ["open", "defaultOpen"],
      outputs: ["openChange"],
    },
  ],
})
class ContextMenu {}

/** Upstream's portal, a pass-through here: ui-sdk's content renders into the body itself. */
@Directive({ selector: "[kuiContextMenuPortal]" })
class ContextMenuPortal {}

/**
 * The region that opens it: a right click (or a long press, or Shift+F10) inside it opens the menu
 * at the pointer, as Base UI's: ui-sdk's context trigger, which also keeps the touch callout off
 * it during a long press.
 */
@Directive({
  selector: "[kuiContextMenuTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuContextTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ContextMenuTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(contextMenu.trigger, this.sx())
  )

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kui…Trigger>`), as Base UI
    // keeps a trigger's own on the element it renders.
    keepSlot("context-menu-trigger", { wins: true })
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
 * The menu, at the pointer: to its right and just below it. ui-sdk's content is structural (in the
 * page only while open) and places itself, with no positioner, in the top layer: the part draws it
 * around the caller's content, in the body, as Base UI's portal puts it, the positioner's styles
 * joining the content's. Its own element stays where it was written, drawing nothing.
 */
@Component({
  selector: "[kuiContextMenuContent]",
  imports: [KeepSlot, UiMenuContent],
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
        kuiSlot="context-menu-content"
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
class ContextMenuContent {
  readonly side = input<MenuContentProps["side"]>("right")
  readonly align = input<MenuContentProps["align"]>("start")
  readonly sideOffset = input(0, { transform: numberAttribute })
  readonly alignOffset = input(4, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly attr = carried(inject(ElementRef).nativeElement)
  protected readonly placed = () =>
    screenAlign(this.side(), this.align(), this.attr("dir"))
  protected readonly container = popupContainer()
  protected readonly part = computed(() =>
    partSx(
      [menuPositioner, popupMotion, menuSurface, contextMenu.content],
      this.sx()
    )
  )
}

/** A group of items, named by its label. */
@Directive({
  selector: "[kuiContextMenuGroup]",
  hostDirectives: [UiMenuGroup],
})
class ContextMenuGroup {
  constructor() {
    keepSlot("context-menu-group")
  }
}

/** A group's label: inside its `ContextMenuGroup` or `ContextMenuRadioGroup`, as Base UI's. */
@Directive({
  selector: "[kuiContextMenuLabel]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuGroupLabel],
  host: {
    "[attr.data-inset]": "inset() ? 'true' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class ContextMenuLabel {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([menuLabel, menuLabelWeight], this.sx())
  )

  constructor() {
    keepSlot("context-menu-label")
  }
}

/** An item: `<div kuiContextMenuItem (click)="…">`, `variant="destructive"`, `inset`, `disabled`. */
@Directive({
  selector: "[kuiContextMenuItem]",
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
class ContextMenuItem {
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
    keepSlot("context-menu-item")
  }
}

/** A menu inside the menu: `<ng-container kuiContextMenuSub>` around its trigger and content. */
@Directive({
  selector: "[kuiContextMenuSub]",
  hostDirectives: [UiMenuSub],
})
class ContextMenuSub {}

/** The item that opens a submenu, with its chevron. */
@Component({
  selector: "[kuiContextMenuSubTrigger]",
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
class ContextMenuSubTrigger {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly icon = contextMenu.subTriggerIcon
  protected readonly part = computed(() =>
    partSx([menuRowBase, menuRowPadding, contextMenu.subTrigger], this.sx())
  )

  constructor() {
    keepSlot("context-menu-sub-trigger")
  }
}

/**
 * A submenu, beside its trigger: drawn as the content is. ui-sdk renders a submenu inside its
 * parent's popup, in the top layer, where Base UI gives it a portal of its own.
 */
@Component({
  selector: "[kuiContextMenuSubContent]",
  imports: [KeepSlot, UiMenuSubContent],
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
        kuiSlot="context-menu-sub-content"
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
class ContextMenuSubContent {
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
        contextMenu.content,
        contextMenu.subContent,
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
  selector: "[kuiContextMenuCheckboxItem]",
  imports: [IconPlaceholder, KeepSlot, SxDirective, UiMenuCheckboxItem],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiMenuCheckboxItem
      #item="uiMenuCheckboxItem"
      kuiSlot="context-menu-checkbox-item"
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
class ContextMenuCheckboxItem {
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
  protected readonly value = `kui-context-menu-checkbox-item-${next++}`
  protected readonly indicator = contextMenu.indicator
  protected readonly part = computed(() =>
    partSx(
      [menuRowBase, menuCheckableRowPadding, contextMenu.checkableRow],
      this.sx()
    )
  )
}

/** Radio items, one chosen: `[(value)]` or `defaultValue`. */
@Directive({
  selector: "[kuiContextMenuRadioGroup]",
  hostDirectives: [
    {
      directive: UiMenuRadioGroup,
      inputs: ["value", "defaultValue"],
      outputs: ["valueChange"],
    },
  ],
})
class ContextMenuRadioGroup {
  constructor() {
    keepSlot("context-menu-radio-group")
  }
}

/**
 * One of its items: `<div kuiContextMenuRadioItem value="top">`; it leaves the menu open. Its
 * check shows while the item is chosen, read from the item's state: ui-sdk's indicator part writes
 * a slot of its own, which Base UI's does not.
 */
@Component({
  selector: "[kuiContextMenuRadioItem]",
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
class ContextMenuRadioItem {
  readonly inset = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly item = inject(UiMenuRadioItem)
  protected readonly indicator = contextMenu.indicator
  protected readonly part = computed(() =>
    partSx(
      [menuRowBase, menuCheckableRowPadding, contextMenu.checkableRow],
      this.sx()
    )
  )

  constructor() {
    keepSlot("context-menu-radio-item")
  }
}

/** A line between groups. */
@Directive({
  selector: "[kuiContextMenuSeparator]",
  providers: [provideSxPart()],
  hostDirectives: [UiMenuSeparator],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class ContextMenuSeparator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(menuSeparator, this.sx()))

  constructor() {
    keepSlot("context-menu-separator")
  }
}

/** An item's keyboard shortcut, at its end: `<span kuiContextMenuShortcut>⌘S</span>`. */
@Directive({
  selector: "[kuiContextMenuShortcut]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "context-menu-shortcut",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class ContextMenuShortcut {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(menuShortcut, this.sx()))
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
