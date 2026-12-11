import {
  Component,
  Directive,
  ElementRef,
  InjectionToken,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  output,
} from "@angular/core"
import {
  Tooltip as UiTooltip,
  TooltipArrow as UiTooltipArrow,
  TooltipContent as UiTooltipContent,
  TooltipTrigger as UiTooltipTrigger,
} from "@ui-sdk/angular/tooltip"
import type {
  TooltipContentProps,
  TooltipOpenChange,
} from "@ui-sdk/angular/tooltip"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { setHostInput } from "../../../lib/angular/host-input"
import { popupMotion } from "../../../styles/overlay.styles"
import { tooltip } from "../../../styles/tooltip.styles"

/** A number attribute, or nothing when it is left out. */
const optionalNumber = (value: unknown) =>
  value == null || value === "" ? undefined : numberAttribute(value)

/** The delay before the tooltips inside open, in ms (`TooltipProvider`'s `delay`). */
const TOOLTIP_DELAY = new InjectionToken<() => number>("kui tooltip delay", {
  factory: () => () => 0,
})

/**
 * The tooltips' shared delay: `<ng-container kuiTooltipProvider delay="300">`. At once by
 * default, as shadcn/ui's `TooltipProvider` (`delay = 0`). ui-sdk has no provider (its tooltips
 * open at once after another on their own): each tooltip's root takes it, as its default `delay`.
 */
@Directive({
  selector: "[kuiTooltipProvider]",
  providers: [
    {
      provide: TOOLTIP_DELAY,
      useFactory: () => {
        const provider = inject(TooltipProvider)
        return () => provider.delay()
      },
    },
  ],
})
class TooltipProvider {
  readonly delay = input(0, { transform: numberAttribute })
}

/** The delay the tooltips inside the nearest `TooltipProvider` open after, read like a signal. */
const useTooltipDelay = () => inject(TOOLTIP_DELAY)

/**
 * A tooltip: `<ng-container kuiTooltip>` around its trigger and content, drawing no element:
 * ui-sdk's root (`uiTooltip`), its `[(open)]`, `defaultOpen`, `closeDelay` and `disabled` its own.
 * Its `delay` defaults to the provider's (0), where ui-sdk's waits 600 ms, so it is this
 * directive's input, handed to ui-sdk's. `(openChanged)` is told each change before it is made,
 * with why, and `details.cancel()` keeps the value (ui-sdk's `beforeOpenChange`).
 */
@Directive({
  selector: "[kuiTooltip]",
  hostDirectives: [
    {
      directive: UiTooltip,
      inputs: ["open", "defaultOpen", "closeDelay", "disabled"],
      outputs: ["openChange"],
    },
  ],
})
class Tooltip {
  readonly delay = input(undefined, { transform: optionalNumber })
  readonly openChanged = output<{
    open: boolean
    details: TooltipOpenChange
  }>()

  constructor() {
    const root = inject(UiTooltip, { self: true })
    const shared = useTooltipDelay()
    effect(() => setHostInput(root.delay, this.delay() ?? shared()))
    root.beforeOpenChange.subscribe((details) =>
      this.openChanged.emit({ open: details.value, details })
    )
  }
}

/** What it describes, opening it on hover and on keyboard focus. */
@Directive({
  selector: "[kuiTooltipTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiTooltipTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class TooltipTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiTooltipTrigger>`).
    keepSlot("tooltip-trigger", { wins: true })
  }
}

/**
 * The tip, above its trigger by default, with its arrow: `<div kuiTooltipContent side="right">`,
 * Base UI's `side`, `align`, `sideOffset` (4) and `alignOffset` (0). ui-sdk's content is structural
 * and places itself, with no positioner: the part draws it around the caller's content, in the
 * body, as Base UI's portal puts it, the positioner's styles joining the content's. ui-sdk keeps it
 * in the page while closed, hidden, so its trigger can point at it. Its own element stays where it
 * was written, drawing nothing, and the `dir` its caller writes on it goes to the content.
 */
@Component({
  selector: "[kuiTooltipContent]",
  imports: [KeepSlot, UiTooltipArrow, UiTooltipContent],
  providers: [provideSxPart()],
  host: {
    style: "display: contents",
    // `align` is also HTML's presentational attribute (text-align), which the caller's
    // `align="end"` would leave on the element.
    "[attr.align]": "null",
  },
  template: `
    <ng-template
      uiTooltipContent
      [side]="side()"
      [align]="align()"
      [sideOffset]="sideOffset()"
      [alignOffset]="alignOffset()"
      [container]="container"
    >
      <div
        kuiSlot="tooltip-content"
        [attr.dir]="host.getAttribute('dir')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
        <div uiTooltipArrow [class]="arrow"></div>
      </div>
    </ng-template>
  `,
})
class TooltipContent {
  readonly side = input<TooltipContentProps["side"]>("top")
  readonly align = input<TooltipContentProps["align"]>("center")
  readonly sideOffset = input(4, { transform: numberAttribute })
  readonly alignOffset = input(0, { transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly container = popupContainer()
  protected readonly arrow = partSx(tooltip.arrow, undefined).class
  protected readonly part = computed(() =>
    partSx([tooltip.positioner, popupMotion, tooltip.content], this.sx())
  )
}

export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  useTooltipDelay,
}
