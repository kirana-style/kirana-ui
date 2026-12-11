import { Component, Directive, computed, input } from "@angular/core"
import {
  Tabs as UiTabs,
  TabsList as UiTabsList,
  TabsPanel as UiTabsPanel,
  TabsTab as UiTabsTab,
} from "@ui-sdk/angular/tabs"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { KeepSlot, keepSlot } from "../../../lib/angular/uisdk-slot"
import { tabs } from "../../../styles/tabs.styles"

/**
 * Tabs: `<div kuiTabs defaultValue="overview">`, on ui-sdk's tabs (`uiTabs`), which write their
 * `data-orientation`: its `[(value)]`, `defaultValue` and `orientation` are ui-sdk's.
 */
@Directive({
  selector: "[kuiTabs]",
  hostDirectives: [
    {
      directive: UiTabs,
      inputs: ["value", "defaultValue", "orientation"],
      outputs: ["valueChange"],
    },
  ],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class Tabs {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(tabs.root, this.sx()))

  constructor() {
    keepSlot("tabs")
  }
}

/** The row of tabs, ui-sdk's list (`role="tablist"`), filled or underlined (`variant="line"`). */
@Directive({
  selector: "[kuiTabsList]",
  hostDirectives: [UiTabsList],
  providers: [provideSxPart()],
  host: {
    "[attr.data-variant]": "variant()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class TabsList {
  readonly variant = input<"default" | "line">("default")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(
      [tabs.list, this.variant() === "line" ? tabs.listLine : tabs.listDefault],
      this.sx()
    )
  )

  constructor() {
    keepSlot("tabs-list")
  }
}

/**
 * A tab: `<button kuiTabsTrigger value="overview">`, ui-sdk's tab (`data-active` while chosen):
 * its `value` and `disabled` are ui-sdk's.
 */
@Directive({
  selector: "button[kuiTabsTrigger]",
  hostDirectives: [{ directive: UiTabsTab, inputs: ["value", "disabled"] }],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class TabsTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(tabs.trigger, this.sx()))

  constructor() {
    keepSlot("tabs-trigger")
  }
}

/**
 * A tab's panel: `<div kuiTabsContent value="overview">`, in the page only while its tab is
 * chosen, as Base UI's. ui-sdk's panel takes that form as a structural part (`*uiTabsPanel`),
 * which an attribute cannot put around its own element: the part draws it around the caller's
 * content, its own element drawing nothing.
 */
@Component({
  selector: "[kuiTabsContent]",
  imports: [KeepSlot, UiTabsPanel],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <ng-template uiTabsPanel [value]="value()">
      <div kuiSlot="tabs-content" [class]="part().class" [style]="part().style">
        <ng-content />
      </div>
    </ng-template>
  `,
})
class TabsContent {
  readonly value = input<string>()
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(tabs.content, this.sx()))
}

export { Tabs, TabsContent, TabsList, TabsTrigger }
