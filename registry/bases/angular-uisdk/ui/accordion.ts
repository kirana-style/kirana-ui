import { Component, Directive, computed, input } from "@angular/core"
import {
  Accordion as UiAccordion,
  AccordionHeader as UiAccordionHeader,
  AccordionItem as UiAccordionItem,
  AccordionPanel as UiAccordionPanel,
  AccordionTrigger as UiAccordionTrigger,
} from "@ui-sdk/angular/accordion"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { accordion } from "../../../styles/accordion.styles"

/**
 * An accordion: `<div kuiAccordion [defaultValue]="['shipping']" multiple>`, on ui-sdk's accordion
 * (`uiAccordion`). Base UI's API: its value is a list of the open items' values, one item open at
 * a time unless `multiple`, and an open item closes again on its trigger; its `defaultValue`,
 * `multiple` and `disabled` are ui-sdk's. ui-sdk's accordion has no orientation (its triggers are
 * each a tab stop, the arrows leaving focus where it is), so `orientation` is written as Base UI's
 * `data-orientation` alone.
 */
@Directive({
  selector: "[kuiAccordion]",
  hostDirectives: [
    {
      directive: UiAccordion,
      inputs: ["defaultValue", "multiple", "disabled"],
    },
  ],
  providers: [provideSxPart()],
  host: {
    "[attr.data-orientation]": "orientation()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class Accordion {
  readonly orientation = input<"horizontal" | "vertical">("vertical")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(accordion.root, this.sx()))

  constructor() {
    keepSlot("accordion")
  }
}

/**
 * One of its sections: `<div kuiAccordionItem value="shipping">`, ui-sdk's item
 * (`uiAccordionItem`, `data-open` while open): its `value` and `disabled` are ui-sdk's.
 */
@Directive({
  selector: "[kuiAccordionItem]",
  hostDirectives: [
    { directive: UiAccordionItem, inputs: ["value", "disabled"] },
  ],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class AccordionItem {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(accordion.item, this.sx()))

  constructor() {
    keepSlot("accordion-item")
  }
}

/**
 * Its heading and the heading's button, with the chevrons that show which way it goes:
 * `<h3 kuiAccordionTrigger>Shipping</h3>` is ui-sdk's header (`uiAccordionHeader`) and draws its
 * trigger inside (`uiAccordionTrigger`, `aria-expanded` and `data-open` while open, and Base UI's
 * `data-panel-open`, which ui-sdk does not write), as React's draws the header around the trigger;
 * the caller's content and `sx` go to the button. ui-sdk names the heading `accordion-header`,
 * which shadcn/ui's markup leaves unnamed.
 */
@Component({
  selector: "h3[kuiAccordionTrigger]",
  imports: [IconPlaceholder, KeepSlot, SxDirective, UiAccordionTrigger],
  hostDirectives: [UiAccordionHeader],
  providers: [provideSxPart()],
  host: {
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <button
      uiAccordionTrigger
      #button="uiAccordionTrigger"
      kuiSlot="accordion-trigger"
      [attr.data-panel-open]="button.state().open ? '' : null"
      [sx]="trigger()"
    >
      <ng-content />
      <svg
        iconPlaceholder
        lucide="ChevronDownIcon"
        tabler="IconChevronDown"
        data-slot="accordion-trigger-icon"
        hugeicons="ArrowDown01Icon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        [sx]="iconClosed"
      ></svg>
      <svg
        iconPlaceholder
        lucide="ChevronUpIcon"
        tabler="IconChevronUp"
        data-slot="accordion-trigger-icon"
        hugeicons="ArrowUp01Icon"
        phosphor="CaretUpIcon"
        remixicon="RiArrowUpSLine"
        [sx]="iconOpen"
      ></svg>
    </button>
  `,
})
class AccordionTrigger {
  readonly sx = input<SxInput>()
  protected readonly iconClosed = accordion.iconClosed
  protected readonly iconOpen = accordion.iconOpen
  protected readonly part = computed(() => partSx(accordion.header, undefined))
  protected readonly trigger = computed(
    () => [accordion.trigger, this.sx()] as SxInput
  )
}

/**
 * What a section shows when open: `<div kuiAccordionContent>`. ui-sdk's panel takes Base UI's
 * form (out of the page while closed, moving over `--accordion-panel-height`) as a structural
 * part (`*uiAccordionPanel`), which an attribute cannot put around its own element: the part draws
 * it, and inside it the part that takes the caller's content and `sx`, as React's, its own element
 * drawing nothing.
 */
@Component({
  selector: "[kuiAccordionContent]",
  imports: [KeepSlot, SxDirective, UiAccordionPanel],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      *uiAccordionPanel
      kuiSlot="accordion-content"
      [class]="part().class"
      [style]="part().style"
    >
      <div [sx]="inner()"><ng-content /></div>
    </div>
  `,
})
class AccordionContent {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx([accordion.content, accordion.contentBase], undefined)
  )
  protected readonly inner = computed(
    () =>
      [accordion.contentInner, accordion.contentInnerBase, this.sx()] as SxInput
  )
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger }
