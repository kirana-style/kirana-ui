import { Component } from "@angular/core"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@workspace/registry/bases/angular-kirana/ui/dialog"
import {
  LabelsProvider,
  provideLabels,
} from "@workspace/registry/lib/angular/labels-provider"

import { NESTED, OWN_LABEL, PLAIN, PROVIDED } from "./template"

@Component({
  selector: "kui-test-labels-plain",
  imports: [Dialog, DialogContent, DialogTitle],
  template: PLAIN,
})
class Plain {}

@Component({
  selector: "kui-test-labels-provided",
  imports: [Dialog, DialogContent, DialogTitle, LabelsProvider],
  template: PROVIDED,
})
class Provided {}

@Component({
  selector: "kui-test-labels-own",
  imports: [Dialog, DialogContent, DialogTitle, LabelsProvider],
  template: OWN_LABEL,
})
class Own {}

@Component({
  selector: "kui-test-labels-nested",
  imports: [Dialog, DialogContent, DialogTitle, LabelsProvider],
  template: NESTED,
})
class Nested {}

@Component({
  selector: "kui-test-labels-providers",
  imports: [Dialog, DialogContent, DialogTitle],
  providers: [provideLabels({ dialog: { close: "Zamknij" } })],
  template: PLAIN,
})
class Providers {}

export default {
  plain: Plain,
  provided: Provided,
  own: Own,
  nested: Nested,
  providers: Providers,
}
