import { Component } from "@angular/core"
import {
  CommandDialog,
  CommandInput,
  CommandItem,
  CommandList,
} from "@workspace/registry/bases/angular-kirana/ui/command"
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@workspace/registry/bases/angular-kirana/ui/dialog"
import {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireProgress,
  QuestionnaireTitle,
} from "@workspace/registry/bases/angular-kirana/ui/questionnaire"
import {
  LabelsProvider,
  provideLabels,
} from "@workspace/registry/lib/angular/labels-provider"

import {
  NESTED,
  OWN_LABEL,
  PLAIN,
  PROVIDED,
  WORDS,
  WORDS_OWN,
  WORDS_PROVIDED,
  WordsFields,
} from "./template"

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

const COMMAND_PARTS = [CommandDialog, CommandInput, CommandItem, CommandList]

const QUESTIONNAIRE_PARTS = [
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireProgress,
  QuestionnaireTitle,
]

@Component({
  selector: "kui-test-labels-words",
  imports: [...COMMAND_PARTS, ...QUESTIONNAIRE_PARTS],
  template: WORDS,
})
class Words extends WordsFields {}

@Component({
  selector: "kui-test-labels-words-provided",
  imports: [...COMMAND_PARTS, ...QUESTIONNAIRE_PARTS, LabelsProvider],
  template: WORDS_PROVIDED,
})
class WordsProvided extends WordsFields {}

@Component({
  selector: "kui-test-labels-words-own",
  imports: [...COMMAND_PARTS, ...QUESTIONNAIRE_PARTS, LabelsProvider],
  template: WORDS_OWN,
})
class WordsOwn extends WordsFields {}

export default {
  plain: Plain,
  provided: Provided,
  own: Own,
  nested: Nested,
  providers: Providers,
  words: Words,
  wordsProvided: WordsProvided,
  wordsOwn: WordsOwn,
}
