import {
  Component,
  Directive,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
} from "@angular/core"
import {
  HoverCard as UiHoverCard,
  HoverCardContent as UiHoverCardContent,
  HoverCardTrigger as UiHoverCardTrigger,
} from "@ui-sdk/angular/hover-card"
import type { HoverCardContentProps } from "@ui-sdk/angular/hover-card"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { setHostInput } from "../../../lib/angular/host-input"
import { hoverCard } from "../../../styles/hover-card.styles"
import { popupMotion } from "../../../styles/overlay.styles"

/** A number attribute, or nothing when it is left out. */
const optionalNumber = (value: unknown) =>
  value == null || value === "" ? undefined : numberAttribute(value)

/**
 * A card that opens while the pointer rests on its trigger: `<ng-container kuiHoverCard>`, drawing
 * no element, as Base UI's preview card: ui-sdk's root (`uiHoverCard`), its `[(open)]` and
 * `defaultOpen` its own. Each part takes its ui-sdk part as a host directive.
 */
@Directive({
  selector: "[kuiHoverCard]",
  hostDirectives: [
    {
      directive: UiHoverCard,
      inputs: ["open", "defaultOpen"],
      outputs: ["openChange"],
    },
  ],
})
class HoverCard {}

/**
 * The link or button the card is about. The card opens `delay` ms (600) after the pointer rests on
 * it and closes `closeDelay` ms (300) after the pointer leaves it and the card, as Base UI's trigger
 * takes them; ui-sdk's root takes them, with the same defaults, so the trigger hands the ones its
 * caller gives up to the root, before any pointer can rest on it.
 */
@Directive({
  selector: "[kuiHoverCardTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiHoverCardTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class HoverCardTrigger {
  readonly delay = input(undefined, { transform: optionalNumber })
  readonly closeDelay = input(undefined, { transform: optionalNumber })
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiHoverCardTrigger>`).
    keepSlot("hover-card-trigger", { wins: true })
    const root = inject(UiHoverCard)
    effect(() => {
      const delay = this.delay()
      const closeDelay = this.closeDelay()
      if (delay !== undefined) setHostInput(root.delay, delay)
      if (closeDelay !== undefined) setHostInput(root.closeDelay, closeDelay)
    })
  }
}

/**
 * The card, below its trigger by default: `<div kuiHoverCardContent side="left">`, Base UI's
 * `side`, `align`, `sideOffset` (4) and `alignOffset` (4). ui-sdk's content is structural (in the
 * page only while open) and places itself, with no positioner: the part draws it around the
 * caller's content, in the body, as Base UI's portal puts it, the positioner's styles joining the
 * content's. Its own element stays where it was written, drawing nothing, and the `dir` its caller
 * writes on it goes to the content.
 */
@Component({
  selector: "[kuiHoverCardContent]",
  imports: [KeepSlot, UiHoverCardContent],
  providers: [provideSxPart()],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <ng-template
      uiHoverCardContent
      [side]="side()"
      [align]="align()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [container]="container"
    >
      <div
        kuiSlot="hover-card-content"
        [attr.dir]="host.getAttribute('dir')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
class HoverCardContent {
  readonly side = input<HoverCardContentProps["side"]>("bottom")
  readonly align = input<HoverCardContentProps["align"]>("center")
  readonly sideOffset = input(4, { transform: numberAttribute })
  readonly alignOffset = input(4, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly container = popupContainer()
  protected readonly part = computed(() =>
    partSx([hoverCard.positioner, popupMotion, hoverCard.content], this.sx())
  )
}

export { HoverCard, HoverCardContent, HoverCardTrigger }
