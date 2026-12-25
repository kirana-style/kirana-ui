import { Component, signal } from "@angular/core"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@workspace/registry/bases/angular-uisdk/ui/pagination"
import { Slider } from "@workspace/registry/bases/angular-uisdk/ui/slider"
import { Switch } from "@workspace/registry/bases/angular-uisdk/ui/switch"
import { Checkbox } from "@workspace/registry/bases/angular-uisdk/ui/checkbox"
import {
  RadioGroup,
  RadioGroupItem,
} from "@workspace/registry/bases/angular-uisdk/ui/radio-group"
import { Label } from "@workspace/registry/bases/angular-uisdk/ui/label"
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@workspace/registry/bases/angular-uisdk/ui/drawer"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/registry/bases/angular-uisdk/ui/toggle-group"

import { PARTS } from "./template"

/** ui-sdk's toggle group, whose one pressed item cannot be let go of. */
const TOGGLE_GROUP = `
  <div kuiToggleGroup [defaultValue]="['a']" [deselectable]="false">
    <button kuiToggleGroupItem value="a">A</button>
    <button kuiToggleGroupItem value="b">B</button>
  </div>
`

@Component({
  selector: "kui-test-parts",
  imports: [
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    Slider,
    Switch,
    Checkbox,
    RadioGroup,
    RadioGroupItem,
    Label,
    Drawer,
    DrawerContent,
    DrawerTitle,
    DrawerTrigger,
    ToggleGroup,
    ToggleGroupItem,
  ],
  template: PARTS + TOGGLE_GROUP,
})
export default class UisdkParts {
  protected readonly invalid = signal(true)
}
