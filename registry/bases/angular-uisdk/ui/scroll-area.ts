import { Component, computed, input } from "@angular/core"
import {
  ScrollArea as UiScrollArea,
  ScrollAreaCorner as UiScrollAreaCorner,
  ScrollAreaScrollbar as UiScrollAreaScrollbar,
  ScrollAreaThumb as UiScrollAreaThumb,
  ScrollAreaViewport as UiScrollAreaViewport,
} from "@ui-sdk/angular/scroll-area"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { scrollArea } from "../../../styles/scroll-area.styles"

/**
 * A scrollbar and its thumb: the area's own vertical one, or `<div kuiScrollBar
 * orientation="horizontal">` inside the area for a horizontal one, on ui-sdk's scrollbar, placed
 * against the area, its thumb sized and moved by the library. ui-sdk keeps it in the page while
 * its axis does not overflow, hidden (`display: none`), where Base UI leaves it out. The part
 * draws it, its own element drawing nothing.
 */
@Component({
  selector: "[kuiScrollBar]",
  imports: [KeepSlot, UiScrollAreaScrollbar, UiScrollAreaThumb],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiScrollAreaScrollbar
      kuiSlot="scroll-area-scrollbar"
      [orientation]="orientation()"
      [attr.data-orientation]="orientation()"
      [class]="part().class"
      [style]="part().style"
    >
      <div uiScrollAreaThumb kuiSlot="scroll-area-thumb" [class]="thumb"></div>
    </div>
  `,
})
class ScrollBar {
  readonly orientation = input<"vertical" | "horizontal">("vertical")
  readonly sx = input<SxInput>()
  protected readonly thumb = partSx(scrollArea.thumb, undefined).class
  protected readonly part = computed(() =>
    partSx(scrollArea.scrollbar, this.sx())
  )
}

/**
 * A box that scrolls with its own thin scrollbars: `<div kuiScrollArea>`, on ui-sdk's scroll area
 * (`uiScrollArea`): the viewport scrolls natively (ui-sdk hides its own scrollbars once custom ones
 * are on the page), holding the caller's content directly, as React's; a vertical scrollbar and
 * ui-sdk's corner come with it, and a caller's horizontal `ScrollBar` is drawn beside the viewport,
 * where the library places scrollbars.
 */
@Component({
  selector: "[kuiScrollArea]",
  imports: [KeepSlot, ScrollBar, UiScrollAreaCorner, UiScrollAreaViewport],
  hostDirectives: [UiScrollArea],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
  template: `
    <div uiScrollAreaViewport kuiSlot="scroll-area-viewport" [class]="viewport">
      <ng-content />
    </div>
    <ng-content select="[kuiScrollBar]" />
    <div kuiScrollBar></div>
    <div uiScrollAreaCorner></div>
  `,
})
class ScrollArea {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(scrollArea.root, this.sx()))
  protected readonly viewport = partSx(scrollArea.viewport, undefined).class

  constructor() {
    keepSlot("scroll-area")
  }
}

export { ScrollArea, ScrollBar }
