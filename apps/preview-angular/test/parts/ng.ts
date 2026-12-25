import { Component, signal } from "@angular/core"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@workspace/registry/bases/angular-ng/ui/pagination"
import { Slider } from "@workspace/registry/bases/angular-ng/ui/slider"
import { Switch } from "@workspace/registry/bases/angular-ng/ui/switch"
import { Checkbox } from "@workspace/registry/bases/angular-ng/ui/checkbox"
import {
  RadioGroup,
  RadioGroupItem,
} from "@workspace/registry/bases/angular-ng/ui/radio-group"
import { Label } from "@workspace/registry/bases/angular-ng/ui/label"
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@workspace/registry/bases/angular-ng/ui/drawer"

import { PARTS } from "./template"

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
  ],
  template: PARTS,
})
export default class NgParts {
  protected readonly invalid = signal(true)
}
