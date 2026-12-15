/**
 * Type checks, never mounted: the combobox on Kirana Primitives takes its items' type, which
 * Angular's compiler reads from `[items]` with strict templates (`tsconfig.app.json`) before the
 * build. A template has no `@ts-expect-error`, so each event goes to a method that takes only the
 * type it names: `any`, `unknown`, a number or the wrong shape fails it.
 */
import { Component } from "@angular/core"

import { Combobox } from "@workspace/registry/bases/angular-kirana/ui/combobox"

const FIXED = ["Next.js", "SvelteKit", "Nuxt.js"] as const

/** `Actual` when it is exactly `Expected`, `never` otherwise, which no value is. */
type Exactly<Actual, Expected> =
  (<T>() => T extends Actual ? 1 : 2) extends <T>() => T extends Expected
    ? 1
    : 2
    ? Actual
    : never

@Component({
  selector: "kui-typed-combobox",
  imports: [Combobox],
  template: `
    <ng-container
      kuiCombobox
      [items]="frameworks"
      [(value)]="one"
      (valueChange)="item($event)"
    ></ng-container>
    <ng-container
      kuiCombobox
      [items]="fixed"
      [(value)]="fixedOne"
      defaultValue="Next.js"
      (valueChange)="fixedItem($event)"
    ></ng-container>
    <ng-container
      kuiCombobox
      [items]="timezones"
      [(value)]="one"
    ></ng-container>
    <ng-container
      kuiCombobox
      [multiple]="true"
      [items]="frameworks"
      [(value)]="many"
      [defaultValue]="[frameworks[0]]"
      (valueChange)="items($event)"
    ></ng-container>
    <ng-container
      kuiCombobox
      multiple
      [items]="frameworks"
      [defaultValue]="[frameworks[0]]"
      (valueChange)="either($event)"
    ></ng-container>
    <ng-container
      kuiCombobox
      [items]="frameworks"
      [(highlightedValue)]="highlighted"
      defaultHighlightedValue="SvelteKit"
      [itemToStringLabel]="upper"
      [itemToStringValue]="lower"
      (highlightedValueChange)="item($event)"
    ></ng-container>
  `,
})
export class TypedCombobox {
  protected readonly frameworks = ["Next.js", "SvelteKit", "Nuxt.js"]
  protected readonly fixed = FIXED
  protected readonly timezones = [
    { value: "Americas", items: ["(GMT-5) New York", "(GMT-8) Los Angeles"] },
    { value: "Europe", items: ["(GMT+0) London", "(GMT+1) Paris"] },
  ]
  protected one: string | null = null
  protected fixedOne: (typeof FIXED)[number] | null = null
  protected many: string[] = []
  protected highlighted: string | null = null
  protected readonly upper = (item: string) => item.toUpperCase()
  protected readonly lower = (item: string) => item.toLowerCase()

  /** One item, or none. */
  protected item<T>(value: Exactly<T, string | null>) {
    return value
  }

  /** A list of items. */
  protected items<T>(value: Exactly<T, string[]>) {
    return value
  }

  /** One item, or none, or a list: the bare `multiple` attribute does not say which. */
  protected either<T>(value: Exactly<T, string[] | string | null>) {
    return value
  }

  /** One of the fixed items, or none: the items' own type, from `[items]`. */
  protected fixedItem<T>(value: Exactly<T, (typeof FIXED)[number] | null>) {
    return value
  }
}
