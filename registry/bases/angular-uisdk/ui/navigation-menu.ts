/**
 * Base UI's navigation menu on ui-sdk's (`uiNavigationMenu`): a bar of items, each trigger showing
 * its content on hover or press, the open content drawn in one viewport that follows the open
 * trigger and takes the content's size, in the body. Each part takes its ui-sdk part as a host
 * directive.
 */
import {
  Component,
  Directive,
  ElementRef,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  NavigationMenu as UiNavigationMenu,
  NavigationMenuContent as UiNavigationMenuContent,
  NavigationMenuItem as UiNavigationMenuItem,
  NavigationMenuLink as UiNavigationMenuLink,
  NavigationMenuList as UiNavigationMenuList,
  NavigationMenuTrigger as UiNavigationMenuTrigger,
  NavigationMenuViewport as UiNavigationMenuViewport,
} from "@ui-sdk/angular/navigation-menu"
import type { NavigationMenuViewportProps } from "@ui-sdk/angular/navigation-menu"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"
import type { Sx } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/angular"
import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { navigationMenu } from "../../../styles/navigation-menu.styles"

/**
 * The menu: `<nav kuiNavigationMenu>` around its list, with the viewport its contents open in.
 * ui-sdk's viewport is Base UI's positioner, popup and viewport in one element, which places itself
 * and stays in the page, hidden, while every content is closed: their styles on it, then its own
 * sizes (`viewportUisdk`), in the body. It keeps ui-sdk's slot (`navigation-menu-viewport`), which
 * Base UI's three parts do not have. `align` places it against the open trigger, `end` at the
 * trigger's right edge in either direction, as Base UI's: ui-sdk reads `start` and `end` in the
 * viewport's own direction, so the viewport, in the body, takes no `dir` from the menu, and each
 * content carries its own.
 */
@Component({
  selector: "nav[kuiNavigationMenu]",
  imports: [UiNavigationMenuViewport],
  providers: [provideSxPart()],
  hostDirectives: [UiNavigationMenu],
  host: { "[class]": "part().class", "[style]": "part().style" },
  template: `<ng-content />
    <ng-template
      uiNavigationMenuViewport
      side="bottom"
      [sideOffset]="8"
      [align]="align()"
      [alignOffset]="0"
      [container]="container"
    >
      <div [class]="viewport().class" [style]="viewport().style"></div>
    </ng-template>`,
})
class NavigationMenu {
  readonly align = input<NavigationMenuViewportProps["align"]>("start")
  readonly sx = input<SxInput>()
  /** Merged over the popup's own style, on the popup the open content is shown in. */
  readonly popupSx = input<SxInput>()
  protected readonly container = popupContainer()
  protected readonly viewport = computed(() =>
    partSx(
      [
        navigationMenu.positioner,
        navigationMenu.popup,
        // A handle as the caller's `sx` is, which the runtime merges among the others.
        this.popupSx() as Sx,
        navigationMenu.viewport,
        navigationMenu.viewportUisdk,
      ],
      undefined
    )
  )
  protected readonly part = computed(() =>
    partSx(navigationMenu.root, this.sx())
  )

  constructor() {
    keepSlot("navigation-menu")
  }
}

@Directive({
  selector: "ul[kuiNavigationMenuList]",
  providers: [provideSxPart()],
  hostDirectives: [UiNavigationMenuList],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class NavigationMenuList {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(navigationMenu.list, this.sx())
  )

  constructor() {
    keepSlot("navigation-menu-list")
  }
}

/** An item of the bar: `<li kuiNavigationMenuItem>`, a trigger and its content, or a link. */
@Directive({
  selector: "li[kuiNavigationMenuItem]",
  providers: [provideSxPart()],
  hostDirectives: [UiNavigationMenuItem],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class NavigationMenuItem {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(navigationMenu.item, this.sx())
  )

  constructor() {
    keepSlot("navigation-menu-item")
  }
}

/** An item's trigger: `<button kuiNavigationMenuTrigger>`, with its chevron. */
@Component({
  selector: "button[kuiNavigationMenuTrigger]",
  imports: [IconPlaceholder, SxDirective],
  providers: [provideSxPart()],
  hostDirectives: [UiNavigationMenuTrigger],
  host: {
    type: "button",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `<ng-content />
    <svg
      iconPlaceholder
      lucide="ChevronDownIcon"
      tabler="IconChevronDown"
      hugeicons="ArrowDown01Icon"
      phosphor="CaretDownIcon"
      remixicon="RiArrowDownSLine"
      aria-hidden="true"
      [sx]="icon"
    ></svg>`,
})
class NavigationMenuTrigger {
  readonly sx = input<SxInput>()
  protected readonly icon = navigationMenu.triggerIcon
  protected readonly part = computed(() =>
    partSx(navigationMenu.trigger, this.sx())
  )

  constructor() {
    keepSlot("navigation-menu-trigger")
  }
}

/**
 * An item's content: `<div kuiNavigationMenuContent>`, shown in the menu's viewport while its item
 * is open. ui-sdk's content is a structural part, which an attribute cannot put around its own
 * element: this element stays in its item, drawing nothing, and draws ui-sdk's in its template,
 * its children projected into it; ui-sdk moves it into the viewport, which takes its size.
 */
@Component({
  selector: "[kuiNavigationMenuContent]",
  imports: [KeepSlot, UiNavigationMenuContent],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <ng-template uiNavigationMenuContent>
      <div
        kuiSlot="navigation-menu-content"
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
class NavigationMenuContent {
  readonly sx = input<SxInput>()
  readonly #element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  // Sized by what it holds (`contentBits`): ui-sdk sizes the viewport to the open content's
  // measured size, and a content as large as the viewport (`width: auto`, `height: 100%`) would
  // keep the size of the first one opened.
  protected readonly part = computed(() =>
    partSx([navigationMenu.content, navigationMenu.contentBits], this.sx())
  )

  /** The reading direction and language written on this element, which the drawn content takes. */
  protected attr(name: "dir" | "data-lang") {
    return this.#element.getAttribute(name)
  }
}

/**
 * A link: `<a kuiNavigationMenuLink href="…">`, in the bar or in a content. Base UI's `active` is
 * ui-sdk's `current` (`aria-current="page"`).
 */
@Directive({
  selector: "[kuiNavigationMenuLink]",
  providers: [provideSxPart()],
  hostDirectives: [
    { directive: UiNavigationMenuLink, inputs: ["current: active"] },
  ],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class NavigationMenuLink {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(navigationMenu.link, this.sx())
  )

  constructor() {
    // Over the slot of a part on the same element, as Base UI keeps a link's own on the element
    // it renders.
    keepSlot("navigation-menu-link", { wins: true })
  }
}

/** The trigger's look, for a link in the bar beside the triggers (upstream's `navigationMenuTriggerStyle()`). */
const navigationMenuTriggerStyle = navigationMenu.triggerLook

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
}
