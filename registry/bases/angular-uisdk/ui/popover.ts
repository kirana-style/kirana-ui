import {
  Component,
  Directive,
  ElementRef,
  computed,
  inject,
  input,
  numberAttribute,
} from "@angular/core"
import {
  Popover as UiPopover,
  PopoverContent as UiPopoverContent,
  PopoverDescription as UiPopoverDescription,
  PopoverTitle as UiPopoverTitle,
  PopoverTrigger as UiPopoverTrigger,
} from "@ui-sdk/angular/popover"
import type { PopoverContentProps } from "@ui-sdk/angular/popover"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { popover } from "../../../styles/popover.styles"
import { popupMotion } from "../../../styles/overlay.styles"

/**
 * A popover: `<ng-container kuiPopover>` around its trigger and content, drawing no element, as
 * Base UI's root: ui-sdk's (`uiPopover`), its `[(open)]` and `defaultOpen` its own. Each part takes
 * its ui-sdk part as a host directive.
 */
@Directive({
  selector: "[kuiPopover]",
  hostDirectives: [
    {
      directive: UiPopover,
      inputs: ["open", "defaultOpen"],
      outputs: ["openChange"],
    },
  ],
})
class Popover {}

/** The button that opens it. */
@Directive({
  selector: "[kuiPopoverTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiPopoverTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class PopoverTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiPopoverTrigger>`).
    keepSlot("popover-trigger", { wins: true })
  }
}

/**
 * What it shows, placed against the trigger: `<div kuiPopoverContent side="top" align="start">`,
 * Base UI's `side`, `align`, `sideOffset` (4) and `alignOffset` (0). ui-sdk's content is
 * structural (in the page only while open) and places itself, with no positioner, in the top
 * layer: the part draws it around the caller's content, in the body, as Base UI's portal puts it,
 * the positioner's styles joining the content's. Its own element stays where it was written,
 * drawing nothing, and the `dir` its caller writes on it goes to the content.
 */
@Component({
  selector: "[kuiPopoverContent]",
  imports: [KeepSlot, UiPopoverContent],
  providers: [provideSxPart()],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <ng-template
      uiPopoverContent
      [side]="side()"
      [align]="align()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [container]="container"
    >
      <div
        kuiSlot="popover-content"
        [attr.dir]="host.getAttribute('dir')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
class PopoverContent {
  readonly side = input<PopoverContentProps["side"]>("bottom")
  readonly align = input<PopoverContentProps["align"]>("center")
  readonly sideOffset = input(4, { transform: numberAttribute })
  readonly alignOffset = input(0, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly container = popupContainer()
  protected readonly part = computed(() =>
    partSx([popover.positioner, popupMotion, popover.content], this.sx())
  )
}

/** Its heading and description, above its content. */
@Directive({
  selector: "[kuiPopoverHeader]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "popover-header",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class PopoverHeader {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(popover.header, this.sx()))
}

/** Its title: `<h2 kuiPopoverTitle>`, as Base UI's, which names the popover. */
@Directive({
  selector: "h2[kuiPopoverTitle]",
  providers: [provideSxPart()],
  hostDirectives: [UiPopoverTitle],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class PopoverTitle {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(popover.title, this.sx()))

  constructor() {
    keepSlot("popover-title")
  }
}

/** Its description: `<p kuiPopoverDescription>`, which describes the popover. */
@Directive({
  selector: "p[kuiPopoverDescription]",
  providers: [provideSxPart()],
  hostDirectives: [UiPopoverDescription],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class PopoverDescription {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(popover.description, this.sx())
  )

  constructor() {
    keepSlot("popover-description")
  }
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
