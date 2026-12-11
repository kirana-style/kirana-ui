import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  Resizable as UiResizable,
  ResizableHandle as UiResizableHandle,
  ResizablePanel as UiResizablePanel,
} from "@ui-sdk/angular/resizable"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { keepSlot } from "../../../lib/angular/uisdk-slot"
import { resizable } from "../../../styles/resizable.styles"

/**
 * Panels a handle resizes: `<div kuiResizablePanelGroup orientation="vertical">`, on ui-sdk's
 * resizable group (`uiResizable`), which writes each panel's share as its `flex`: its
 * `orientation` is ui-sdk's, and `layoutChange` is told every panel's share, in percent, as a
 * handle moves them (React's `onLayoutChange`, ui-sdk's own). It writes react-resizable-panels'
 * `data-group` and the group's `aria-orientation`, which the state keys read on React's ui-sdk
 * base. The group clips its panels, as react-resizable-panels writes inline on its own, and a group
 * inside another's panel shrinks with it.
 */
@Directive({
  selector: "[kuiResizablePanelGroup]",
  hostDirectives: [
    {
      directive: UiResizable,
      inputs: ["orientation"],
      outputs: ["layoutChange"],
    },
  ],
  providers: [provideSxPart()],
  host: {
    "data-group": "",
    "[attr.aria-orientation]": "root.orientation() ?? 'horizontal'",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class ResizablePanelGroup {
  readonly sx = input<SxInput>()
  protected readonly root = inject(UiResizable, { self: true })
  /** Inside another group's panel. */
  readonly #nested =
    inject(UiResizable, { skipSelf: true, optional: true }) !== null
  protected readonly part = computed(() =>
    partSx(
      [
        resizable.group,
        resizable.groupUisdk,
        this.#nested && resizable.groupNestedKirana,
      ],
      this.sx()
    )
  )

  constructor() {
    keepSlot("resizable-panel-group")
  }
}

/**
 * One of its panels: `<div kuiResizablePanel [defaultSize]="25">`, sizes in percent, ui-sdk's panel
 * (`uiResizablePanel`): its `defaultSize`, `minSize` and `maxSize` are ui-sdk's, which keeps its
 * share (`min-width: 0`, `min-height: 0`). It holds the caller's content in a box that fills it, as
 * react-resizable-panels draws a panel.
 */
@Component({
  selector: "[kuiResizablePanel]",
  hostDirectives: [
    {
      directive: UiResizablePanel,
      inputs: ["defaultSize", "minSize", "maxSize"],
    },
  ],
  host: { "[class]": "panel" },
  template: `<div
    style="max-height: 100%; max-width: 100%; flex-grow: 1; overflow: auto"
  >
    <ng-content />
  </div>`,
})
class ResizablePanel {
  protected readonly panel = partSx(resizable.panelKirana, undefined).class

  constructor() {
    keepSlot("resizable-panel")
  }
}

/**
 * The boundary between two panels, ui-sdk's handle (`uiResizableHandle`), which the pointer drags
 * and the arrow keys move, and which never shrinks; `withHandle` draws a grip on it. It writes
 * react-resizable-panels' `data-separator`, which the state keys read, beside ui-sdk's own
 * `aria-orientation`.
 */
@Component({
  selector: "[kuiResizableHandle]",
  imports: [SxDirective],
  hostDirectives: [UiResizableHandle],
  providers: [provideSxPart()],
  host: {
    "data-separator": "",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `@if (withHandle()) {
    <div [sx]="grip"></div>
  }`,
})
class ResizableHandle {
  readonly withHandle = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly grip = resizable.grip
  protected readonly part = computed(() => partSx(resizable.handle, this.sx()))

  constructor() {
    keepSlot("resizable-handle")
  }
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
