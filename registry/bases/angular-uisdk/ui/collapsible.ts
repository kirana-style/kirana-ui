import {
  Component,
  Directive,
  HostAttributeToken,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  Collapsible as UiCollapsible,
  CollapsiblePanel as UiCollapsiblePanel,
  CollapsibleTrigger as UiCollapsibleTrigger,
} from "@ui-sdk/angular/collapsible"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"

/**
 * A section that opens and closes: `<div kuiCollapsible [(open)]="open">`, on ui-sdk's collapsible
 * (`uiCollapsible`), which writes `data-open` and `data-closed`: its `[(open)]`, `defaultOpen` and
 * `disabled` are ui-sdk's.
 */
@Directive({
  selector: "[kuiCollapsible]",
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
class Collapsible {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<li kuiSidebarMenuItem kuiCollapsible>`), as
    // Base UI keeps the root's on the element it renders.
    keepSlot("collapsible", { wins: true })
  }
}

/**
 * The button that opens and closes it, ui-sdk's trigger (`uiCollapsibleTrigger`: `aria-expanded`,
 * `data-open`), and Base UI's `data-panel-open` while open, which ui-sdk does not write and the
 * examples read (a chevron that turns). Its slot is the element's, unless another part is the one
 * React renders it into (`<button kuiCollapsibleTrigger kuiSidebarGroupLabel
 * dataSlot="sidebar-group-label">`, where React's label renders the trigger): that part's, as the
 * attribute is written.
 */
@Directive({
  selector: "[kuiCollapsibleTrigger]",
  hostDirectives: [UiCollapsibleTrigger],
  providers: [provideSxPart()],
  host: {
    "[attr.data-panel-open]": "trigger.state().open ? '' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class CollapsibleTrigger {
  /** Read once, as the attribute is written, where the slot is kept. */
  readonly dataSlot = input("collapsible-trigger")
  readonly sx = input<SxInput>()
  protected readonly trigger = inject(UiCollapsibleTrigger)
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kui…Trigger>`), as Base UI
    // keeps a trigger's own on the element it renders.
    keepSlot(
      inject(new HostAttributeToken("dataSlot"), { optional: true }) ??
        "collapsible-trigger",
      { wins: true }
    )
  }
}

/**
 * What it shows when open: `<div kuiCollapsibleContent>`. ui-sdk's panel takes Base UI's form (out
 * of the page while closed, `--collapsible-panel-height` its height while it moves) as a
 * structural part (`*uiCollapsiblePanel`), which an attribute cannot put around its own element:
 * the part draws it around the caller's content, its own element drawing nothing.
 */
@Component({
  selector: "[kuiCollapsibleContent]",
  imports: [KeepSlot, UiCollapsiblePanel],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      *uiCollapsiblePanel
      kuiSlot="collapsible-content"
      [class]="part().class"
      [style]="part().style"
    >
      <ng-content />
    </div>
  `,
})
class CollapsibleContent {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))
}

export { Collapsible, CollapsibleContent, CollapsibleTrigger }
