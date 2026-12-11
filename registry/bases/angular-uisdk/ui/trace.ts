import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  Collapsible as UiCollapsible,
  CollapsiblePanel as UiCollapsiblePanel,
  CollapsibleTrigger as UiCollapsibleTrigger,
} from "@ui-sdk/angular/collapsible"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { trace } from "../../../styles/trace.styles"

@Directive({
  selector: "[kuiTrace]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "trace",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class Trace {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(trace.root, this.sx()))
}

/**
 * A step that opens on its details: ui-sdk's collapsible (`uiCollapsible`), in the trace's look.
 * `[(open)]`, `defaultOpen`, `disabled`.
 */
@Directive({
  selector: "[kuiTraceCollapsible]",
  hostDirectives: [
    {
      directive: UiCollapsible,
      inputs: ["open", "defaultOpen", "disabled"],
      outputs: ["openChange"],
    },
  ],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class TraceCollapsible {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(trace.collapsible, this.sx()))

  constructor() {
    keepSlot("trace-collapsible")
  }
}

/**
 * Its details: ui-sdk's panel, structural (`uiCollapsiblePanel` on a template, out of the page
 * while closed, `--collapsible-panel-height` its height while it moves), so the part draws it
 * around the caller's content, its own element drawing nothing. `keepMounted` keeps it in the
 * page, hidden.
 */
@Component({
  selector: "[kuiTraceCollapsibleContent]",
  imports: [KeepSlot, SxDirective, UiCollapsiblePanel],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <ng-template uiCollapsiblePanel [keepMounted]="keepMounted()">
      <div kuiSlot="trace-collapsible-content" [class]="part">
        <div data-slot="trace-collapsible-content-inner" [sx]="inner()">
          <ng-content />
        </div>
      </div>
    </ng-template>
  `,
})
class TraceCollapsibleContent {
  readonly sx = input<SxInput>()
  readonly keepMounted = input(false, { transform: booleanAttribute })
  protected readonly part = partSx(trace.content, undefined).class
  protected readonly inner = computed(
    () => [trace.contentInner, this.sx()] as SxInput
  )
}

/**
 * The button that opens it, with its chevron: ui-sdk's trigger (`aria-expanded`, `data-open`),
 * and Base UI's `data-panel-open` while open, which ui-sdk does not write.
 */
@Component({
  selector: "button[kuiTraceCollapsibleTrigger]",
  imports: [IconPlaceholder, SxDirective],
  hostDirectives: [UiCollapsibleTrigger],
  providers: [provideSxPart()],
  host: {
    "[attr.data-panel-open]": "trigger.state().open ? '' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <ng-content />
    <span data-slot="trace-icon" aria-hidden="true" [sx]="icon">
      <svg
        iconPlaceholder
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
      ></svg>
    </span>
  `,
})
class TraceCollapsibleTrigger {
  readonly sx = input<SxInput>()
  protected readonly trigger = inject(UiCollapsibleTrigger)
  protected readonly icon = [trace.icon, trace.chevron] as SxInput
  protected readonly part = computed(() => partSx(trace.trigger, this.sx()))

  constructor() {
    keepSlot("trace-collapsible-trigger")
  }
}

@Directive({
  selector: "[kuiTraceDescription]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "trace-description",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class TraceDescription {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(trace.description, this.sx()))
}

@Directive({
  selector: "[kuiTraceIcon]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "trace-icon",
    "aria-hidden": "true",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class TraceIcon {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(trace.icon, this.sx()))
}

@Directive({
  selector: "[kuiTraceLine]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "trace-line",
    "[attr.data-status]": "status()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class TraceLine {
  readonly status = input<"running" | "error" | "pending" | undefined>(
    undefined
  )
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(trace.line, this.sx()))
}

@Directive({
  selector: "[kuiTraceTitle]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "trace-title",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class TraceTitle {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(trace.title, this.sx()))
}

export {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
}
