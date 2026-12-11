import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from "@angular/core"
import {
  Drawer as UiDrawer,
  DrawerBackdrop as UiDrawerBackdrop,
  DrawerClose as UiDrawerClose,
  DrawerContent as UiDrawerContent,
  DrawerDescription as UiDrawerDescription,
  DrawerTitle as UiDrawerTitle,
  DrawerTrigger as UiDrawerTrigger,
} from "@ui-sdk/angular/drawer"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { setHostInput } from "../../../lib/angular/host-input"
import { drawer } from "../../../styles/drawer.styles"

/** Base UI's swipe directions, each the edge ui-sdk names as its `side`. */
type SwipeDirection = "up" | "down" | "left" | "right"
const SIDES = {
  up: "top",
  down: "bottom",
  left: "left",
  right: "right",
} as const

/**
 * A drawer: `<ng-container kuiDrawer swipeDirection="right">` around its trigger and content,
 * drawing no element, as Base UI's root: ui-sdk's (`uiDrawer`), its `[(open)]`, `defaultOpen` and
 * `modal` (`false` leaves the page usable) its own. Base UI's `swipeDirection` (the edge it leaves
 * by, `down` by default) is ui-sdk's `side`, and its `snapPoints` (a fraction, or a length such as
 * `"148px"`) ui-sdk reads the same: the root takes both and hands them to ui-sdk's, which its caller
 * cannot bind through it. `showSwipeHandle` is the registry's. Its popup renders in the body, as
 * Base UI's portal puts it.
 */
@Directive({
  selector: "[kuiDrawer]",
  hostDirectives: [
    {
      directive: UiDrawer,
      inputs: ["open", "defaultOpen", "modal"],
      outputs: ["openChange"],
    },
  ],
})
class Drawer {
  readonly swipeDirection = input<SwipeDirection | undefined>("down")
  readonly snapPoints = input<readonly (number | string)[]>()
  readonly showSwipeHandle = input(false, { transform: booleanAttribute })
  readonly #root = inject(UiDrawer, { self: true })
  /** What its content reads of it: whether it is modal, its swipe's direction and axis, its snap points. */
  readonly isModal = computed(() => this.#root.modal() ?? true)
  readonly direction = computed(() => this.swipeDirection() ?? "down")
  readonly axis = computed(() => {
    const direction = this.direction()
    return direction === "up" || direction === "down" ? "y" : "x"
  })
  readonly hasSnapPoints = computed(() => !!this.snapPoints()?.length)

  constructor() {
    setHostInput(this.#root.container, popupContainer())
    effect(() => {
      setHostInput(this.#root.side, SIDES[this.direction()])
      const snapPoints = this.snapPoints()
      setHostInput(
        this.#root.snapPoints,
        snapPoints && ([...snapPoints] as ReturnType<UiDrawer["snapPoints"]>)
      )
    })
  }
}

/** The button that opens it. */
@Directive({
  selector: "[kuiDrawerTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiDrawerTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DrawerTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiDrawerTrigger>`).
    keepSlot("drawer-trigger", { wins: true })
  }
}

/** Upstream's portal, a pass-through here: ui-sdk's content renders in the body itself. */
@Directive({ selector: "[kuiDrawerPortal]" })
class DrawerPortal {}

/** A button that closes it. */
@Directive({
  selector: "[kuiDrawerClose]",
  providers: [provideSxPart()],
  hostDirectives: [UiDrawerClose],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DrawerClose {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    keepSlot("drawer-close", { wins: true })
  }
}

/**
 * The drawer itself: `<div kuiDrawerContent>`, ui-sdk's content, its children wrapped as Base UI's
 * (`drawer-content`), the swipe handle above them when asked for, the backdrop behind it when it
 * is modal. ui-sdk's content is structural (in the page only while open), places itself in a
 * viewport of its own and moves itself (`translate`), so it takes the popup's and the content's
 * styles but not Base UI's motion, and the attributes the registry's styles read on Base UI's
 * (`data-swipe-direction`, `data-swipe-axis`). Focus goes to the popup as it opens, as Base UI's
 * drawer puts it, where ui-sdk's goes to the first field. Its own element stays where it was
 * written, drawing nothing, and the `dir` its caller writes on it goes to the popup.
 */
@Component({
  selector: "[kuiDrawerContent]",
  imports: [KeepSlot, UiDrawerBackdrop, UiDrawerContent],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    @if (root.isModal()) {
      <ng-template uiDrawerBackdrop>
        <div
          kuiSlot="drawer-overlay"
          [attr.data-snap-points]="root.hasSnapPoints() ? '' : null"
          [class]="overlay"
        ></div>
      </ng-template>
    }
    <ng-template uiDrawerContent initialFocus="content">
      <div
        kuiSlot="drawer-popup"
        [attr.data-modal]="root.isModal()"
        [attr.data-swipe-axis]="root.axis()"
        [attr.data-swipe-direction]="root.direction()"
        [attr.data-snap-points]="root.hasSnapPoints() ? '' : null"
        [attr.dir]="host.getAttribute('dir')"
        [class]="part().class"
        [style]="part().style"
      >
        @if (root.showSwipeHandle()) {
          <div
            data-slot="drawer-swipe-handle"
            aria-hidden="true"
            [class]="handle"
          ></div>
        }
        <div data-slot="drawer-content" [class]="content">
          <ng-content />
        </div>
      </div>
    </ng-template>
  `,
})
class DrawerContent {
  readonly sx = input<SxInput>()
  protected readonly root = inject(Drawer)
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly overlay = partSx(drawer.overlay, undefined).class
  protected readonly handle = partSx(drawer.swipeHandle, undefined).class
  protected readonly content = partSx(drawer.content, undefined).class
  protected readonly part = computed(() => partSx(drawer.popup, this.sx()))
}

@Directive({
  selector: "[kuiDrawerHeader]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "drawer-header",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class DrawerHeader {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(drawer.header, this.sx()))
}

@Directive({
  selector: "[kuiDrawerFooter]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "drawer-footer",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class DrawerFooter {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(drawer.footer, this.sx()))
}

/** Its title, which names the dialog. */
@Directive({
  selector: "h2[kuiDrawerTitle]",
  providers: [provideSxPart()],
  hostDirectives: [UiDrawerTitle],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DrawerTitle {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(drawer.title, this.sx()))

  constructor() {
    keepSlot("drawer-title")
  }
}

/** Its description, which describes the dialog. */
@Directive({
  selector: "p[kuiDrawerDescription]",
  providers: [provideSxPart()],
  hostDirectives: [UiDrawerDescription],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DrawerDescription {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(drawer.description, this.sx())
  )

  constructor() {
    keepSlot("drawer-description")
  }
}

export {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPortal,
  DrawerTitle,
  DrawerTrigger,
}
