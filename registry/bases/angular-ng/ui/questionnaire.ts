import {
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  model,
  output,
  untracked,
  viewChild,
} from "@angular/core"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { injectLabels } from "../../../lib/angular/labels-provider"
import { questionnaireId } from "../../../lib/questionnaire"
import type {
  QuestionnaireInputType,
  QuestionnaireItemDefinition,
  QuestionnaireItemStatus,
  QuestionnaireNavigation,
  QuestionnaireShortcutMode,
} from "../../../lib/questionnaire"
import {
  QUESTIONNAIRE,
  QUESTIONNAIRE_CHOICE,
  QUESTIONNAIRE_ITEM,
  createQuestionnaireRoot,
  follow,
  hostAttributes,
  hostedByAnotherPart,
  injectQuestionnaire,
  injectQuestionnaireItem,
} from "../../../lib/angular/questionnaire"
import { button } from "../../../styles/button.styles"
import { input as inputLook } from "../../../styles/input.styles"
import { questionnaire } from "../../../styles/questionnaire.styles"

/** No look of its own: another part on the host draws it. */
const NONE = { class: "", style: "" }

/**
 * A multi-step questionnaire, a directive on the form the caller writes (`<form kuiQuestionnaire
 * [items]="items" (submit)="save($event)">`), its items, choices and navigation the parts below.
 * The caller's own `(submit)` hears the form only once every item is answered or skipped; with
 * one unanswered, the questionnaire shows it instead. `[(item)]` holds the active item.
 */
@Directive({
  selector: "form[kuiQuestionnaire]",
  exportAs: "kuiQuestionnaire",
  providers: [
    provideSxPart(),
    { provide: QUESTIONNAIRE, useFactory: () => inject(Questionnaire).root },
  ],
  host: {
    "data-slot": "questionnaire",
    // What the inputs say is the questionnaire's, not the form's own attributes.
    "[attr.defaultItem]": "null",
    "[attr.shortcuts]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
    "(keydown)": "root.questionnaire.keyDown($event)",
    "(reset)": "root.questionnaire.reset($event)",
    "(submit)": "submit($event)",
  },
})
class Questionnaire {
  readonly defaultItem = input<string>()
  /** The active item, held by the caller with `[(item)]`. */
  readonly item = model<string | undefined>()
  readonly items = input<readonly QuestionnaireItemDefinition[]>()
  readonly noValidate = input(true, { transform: booleanAttribute })
  readonly shortcuts = input<QuestionnaireShortcutMode>()
  readonly sx = input<SxInput>()
  readonly root = createQuestionnaireRoot(() => ({
    defaultItem: this.defaultItem(),
    item: this.item(),
    items: this.items(),
    noValidate: this.noValidate(),
    onItemChange: (next: string) => this.item.set(next),
    shortcuts: this.shortcuts(),
  }))
  protected readonly part = computed(() =>
    partSx(questionnaire.root, this.sx())
  )

  constructor() {
    this.root.questionnaire.setForm(inject(ElementRef).nativeElement)
    hostAttributes(this.root.read(() => this.root.questionnaire.attributes()))
  }

  protected submit(event: Event) {
    // The caller's handler runs after this one, on the same form: stopped while an item is unanswered.
    if (!this.root.questionnaire.submit(event)) event.stopImmediatePropagation()
  }
}

/**
 * The progress, `Question 2 of 3` unless the caller writes its own
 * (`#progress="kuiQuestionnaireProgress"`, `{{ progress.state().current }}`), on any element. Its
 * name and the value a screen reader announces are the labels provider's unless it is given its
 * own `aria-label` and `aria-valuetext`.
 */
@Component({
  selector: "[kuiQuestionnaireProgress]",
  exportAs: "kuiQuestionnaireProgress",
  providers: [provideSxPart()],
  host: {
    "[attr.data-slot]": "'questionnaire-progress'",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `<ng-content>{{ progress().label }}</ng-content>`,
})
class QuestionnaireProgress {
  readonly sx = input<SxInput>()
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: "aria-label",
  })
  readonly ariaValueText = input<string | undefined>(undefined, {
    alias: "aria-valuetext",
  })
  readonly #root = injectQuestionnaire("QuestionnaireProgress")
  protected readonly progress = this.#root.read(() =>
    this.#root.questionnaire.progress()
  )
  /** The progress, for the caller's own content. */
  readonly state = this.#root.read(() => this.#root.questionnaire.state())
  readonly #hosted = hostedByAnotherPart("kuiQuestionnaireProgress")
  protected readonly part = computed(() =>
    this.#hosted ? NONE : partSx(questionnaire.progress, this.sx())
  )

  constructor() {
    hostAttributes(() => {
      const { attributes } = this.progress()
      return {
        ...attributes,
        "aria-label": this.ariaLabel() ?? attributes["aria-label"],
        "aria-valuetext": this.ariaValueText() ?? attributes["aria-valuetext"],
      }
    })
  }
}

/** A question: a fieldset, shown while it is the active item. */
@Directive({
  selector: "fieldset[kuiQuestionnaireItem]",
  providers: [
    provideSxPart(),
    {
      provide: QUESTIONNAIRE_ITEM,
      useExisting: forwardRef(() => QuestionnaireItem),
    },
  ],
  host: {
    "data-slot": "questionnaire-item",
    "[attr.name]": "null",
    "[attr.invalid]": "null",
    "[attr.multiple]": "null",
    "[attr.required]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class QuestionnaireItem {
  readonly name = input.required<string>()
  readonly disabled = input(false, { transform: booleanAttribute })
  /** The caller's own verdict, as a schema's. */
  readonly invalid = input(false, { transform: booleanAttribute })
  readonly multiple = input(false, { transform: booleanAttribute })
  readonly required = input(false, { transform: booleanAttribute })
  readonly ariaDescribedby = input<string>(undefined, {
    alias: "aria-describedby",
  })
  readonly ariaKeyshortcuts = input<string>(undefined, {
    alias: "aria-keyshortcuts",
  })
  readonly statusChange = output<QuestionnaireItemStatus>()
  readonly sx = input<SxInput>()
  readonly #root = injectQuestionnaire("QuestionnaireItem")
  /** The item's logic, which its answers and texts register with. */
  readonly item = this.#root.questionnaire.addItem({ name: "" })
  protected readonly part = computed(() =>
    partSx(questionnaire.item, this.sx())
  )

  constructor() {
    follow(
      () => ({
        name: this.name(),
        disabled: this.disabled(),
        invalid: this.invalid(),
        multiple: this.multiple(),
        required: this.required(),
        onStatusChange: (status: QuestionnaireItemStatus) =>
          this.statusChange.emit(status),
      }),
      (next) => this.item.setProps(next)
    )
    this.item.setElement(inject(ElementRef).nativeElement)
    inject(DestroyRef).onDestroy(() => this.item.remove())
    hostAttributes(
      this.#root.read(() =>
        this.item.attributes({
          describedBy: this.ariaDescribedby(),
          keyShortcuts: this.ariaKeyshortcuts(),
        })
      )
    )
  }
}

/**
 * A question's title: its legend (`<legend kuiQuestionnaireTitle>`), or another part's element
 * (`<div kuiCardTitle kuiQuestionnaireTitle>`), which keeps that part's look.
 */
@Directive({
  selector: "[kuiQuestionnaireTitle]",
  providers: [provideSxPart()],
  host: {
    "[attr.data-slot]": "'questionnaire-title'",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class QuestionnaireTitle {
  readonly sx = input<SxInput>()
  readonly #hosted = hostedByAnotherPart("kuiQuestionnaireTitle")
  protected readonly part = computed(() =>
    this.#hosted ? NONE : partSx(questionnaire.title, this.sx())
  )

  constructor() {
    injectQuestionnaireItem("QuestionnaireTitle")
  }
}

/** A question's description, which describes its item; on another part's element, as the title. */
@Directive({
  selector: "[kuiQuestionnaireDescription]",
  providers: [provideSxPart()],
  host: {
    "[attr.data-slot]": "'questionnaire-description'",
    "[attr.id]": "descriptionId()",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class QuestionnaireDescription {
  readonly id = input<string>()
  readonly sx = input<SxInput>()
  readonly #ownId = questionnaireId()
  readonly #element: HTMLElement = inject(ElementRef).nativeElement
  // The id another part on the host gave it (a dialog's description names the dialog by it), or
  // its own.
  protected readonly descriptionId = computed(
    () => this.id() ?? (this.#element.id || this.#ownId)
  )
  readonly #hosted = hostedByAnotherPart("kuiQuestionnaireDescription")
  protected readonly part = computed(() =>
    this.#hosted ? NONE : partSx(questionnaire.description, this.sx())
  )

  constructor() {
    const item = injectQuestionnaireItem("QuestionnaireDescription")
    // It describes the item while it is drawn.
    effect((onCleanup) => {
      const id = this.descriptionId()
      onCleanup(untracked(() => item.addDescription(id)))
    })
  }
}

/** A question's answers. */
@Directive({
  selector: "[kuiQuestionnaireChoices]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "questionnaire-choices",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class QuestionnaireChoices {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(questionnaire.choices, this.sx())
  )

  constructor() {
    const root = injectQuestionnaire("QuestionnaireChoices")
    const item = injectQuestionnaireItem("QuestionnaireChoices")
    hostAttributes(root.read(() => item.choicesAttributes()))
  }
}

/**
 * A fixed answer: a label around its native radio or checkbox, its indicator, the caller's content
 * and its shortcut. Its input's `change` bubbles to the label, where the caller listens
 * (`(change)="…"`); `[checked]` holds it.
 */
@Component({
  selector: "label[kuiQuestionnaireChoice]",
  imports: [IconPlaceholder, SxDirective],
  providers: [
    provideSxPart(),
    {
      provide: QUESTIONNAIRE_CHOICE,
      useExisting: forwardRef(() => QuestionnaireChoice),
    },
  ],
  host: {
    "data-slot": "questionnaire-choice",
    "[attr.value]": "null",
    "[attr.checked]": "null",
    "[attr.defaultChecked]": "null",
    "[attr.disabled]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <input
      #input
      data-slot="questionnaire-choice-input"
      [sx]="look.choiceInput"
      (change)="choice.change($event)"
    />
    <span
      aria-hidden="true"
      data-slot="questionnaire-choice-indicator"
      [sx]="look.indicator"
    >
      <span
        data-slot="questionnaire-choice-indicator-dot"
        [sx]="[look.dot, look.dotDark]"
      ></span>
      <svg
        iconPlaceholder
        data-slot="questionnaire-choice-indicator-check"
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
        [sx]="look.check"
      ></svg>
    </span>
    <span data-slot="questionnaire-choice-label" [sx]="look.label"
      ><ng-content
    /></span>
    <span
      aria-hidden="true"
      data-slot="questionnaire-choice-shortcut"
      [attr.data-shortcut]="shortcut()"
      [hidden]="shortcut() === null"
      [sx]="look.shortcut"
      >{{ shortcut() }}</span
    >
  `,
})
class QuestionnaireChoice {
  readonly value = input.required<string>()
  /** Its checked state, held by the caller, which follows its `change`. */
  readonly checked = input<boolean | undefined>(undefined)
  readonly defaultChecked = input(false, { transform: booleanAttribute })
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  readonly #root = injectQuestionnaire("QuestionnaireChoice")
  /** The choice's logic. */
  readonly choice = injectQuestionnaireItem("QuestionnaireChoice").addChoice({
    value: "",
  })
  protected readonly look = questionnaire
  protected readonly shortcut = this.#root.read(
    () => this.choice.state().shortcut
  )
  protected readonly part = computed(() =>
    partSx(questionnaire.choice, this.sx())
  )
  protected readonly inputElement =
    viewChild<ElementRef<HTMLInputElement>>("input")

  constructor() {
    follow(
      () => ({
        value: this.value(),
        checked: this.checked(),
        defaultChecked: this.defaultChecked(),
        disabled: this.disabled(),
      }),
      (next) => this.choice.setProps(next)
    )
    effect(() => {
      const element = this.inputElement()?.nativeElement
      if (element) untracked(() => this.choice.setElement(element))
    })
    inject(DestroyRef).onDestroy(() => this.choice.remove())
    hostAttributes(this.#root.read(() => this.choice.attributes()))
    hostAttributes(
      this.#root.read(() => this.choice.inputAttributes()),
      () => this.inputElement()?.nativeElement
    )
  }
}

/** A choice's second line. */
@Directive({
  selector: "[kuiQuestionnaireChoiceDescription]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "questionnaire-choice-description",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class QuestionnaireChoiceDescription {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(questionnaire.choiceDescription, this.sx())
  )
}

/**
 * A typed answer: `<div kuiQuestionnaireInput aria-label="…" placeholder="…">`, the wrapper React's
 * draws, holding the input, which takes the label, the placeholder, the caller's `sx` and
 * `[(value)]`.
 */
@Component({
  selector: "[kuiQuestionnaireInput]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "questionnaire-input-wrapper",
    "[attr.aria-label]": "null",
    "[attr.placeholder]": "null",
    "[attr.type]": "null",
    "[attr.disabled]": "null",
    "[attr.defaultValue]": "null",
    "[class]": "wrapper.class",
    "[style]": "wrapper.style",
  },
  template: `
    <input
      #input
      data-slot="questionnaire-input"
      [attr.aria-label]="ariaLabel()"
      [attr.placeholder]="placeholder()"
      [class]="look().class"
      [style]="look().style"
      (input)="onInput($event)"
    />
  `,
})
class QuestionnaireInput {
  readonly ariaLabel = input<string>(undefined, { alias: "aria-label" })
  readonly placeholder = input<string>()
  readonly defaultValue = input<string>()
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly type = input<QuestionnaireInputType>("text")
  /** Its value, held by the caller with `[(value)]`. */
  readonly value = model<string | undefined>()
  readonly sx = input<SxInput>()
  readonly #root = injectQuestionnaire("QuestionnaireInput")
  /** The answer's logic. */
  readonly answer = injectQuestionnaireItem("QuestionnaireInput").addInput({})
  protected readonly wrapper = partSx(questionnaire.inputWrapper, undefined)
  /** Input's look, the questionnaire's over it and the caller's last, on the input. */
  protected readonly look = computed(() =>
    partSx([inputLook, questionnaire.input], this.sx())
  )
  protected readonly inputElement =
    viewChild<ElementRef<HTMLInputElement>>("input")

  constructor() {
    follow(
      () => ({
        defaultValue: this.defaultValue(),
        disabled: this.disabled(),
        type: this.type(),
        value: this.value(),
      }),
      (next) => this.answer.setProps(next)
    )
    effect(() => {
      const element = this.inputElement()?.nativeElement
      if (element) untracked(() => this.answer.setElement(element))
    })
    inject(DestroyRef).onDestroy(() => this.answer.remove())
    hostAttributes(
      this.#root.read(() => ({
        ...this.answer.attributes(),
        value: this.value(),
      })),
      () => this.inputElement()?.nativeElement
    )
  }

  protected onInput(event: Event) {
    if (this.value() !== undefined)
      this.value.set((event.target as HTMLInputElement).value)
    this.answer.input(event)
  }
}

/** A question's error, its own message unless the caller writes one. */
@Component({
  selector: "[kuiQuestionnaireError]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "questionnaire-error",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `<ng-content>{{ error().message }}</ng-content>`,
})
class QuestionnaireError {
  readonly id = input<string>()
  readonly sx = input<SxInput>()
  readonly #ownId = questionnaireId()
  readonly #errorId = computed(() => this.id() ?? this.#ownId)
  readonly #root = injectQuestionnaire("QuestionnaireError")
  readonly #item = injectQuestionnaireItem("QuestionnaireError")
  protected readonly error = this.#root.read(() =>
    this.#item.error(this.#errorId())
  )
  protected readonly part = computed(() =>
    partSx(questionnaire.error, this.sx())
  )

  constructor() {
    // It describes the item while the item is invalid.
    effect((onCleanup) => {
      const id = this.#errorId()
      onCleanup(untracked(() => this.#item.addError(id)))
    })
    hostAttributes(() => this.error().attributes)
  }
}

/** The navigation's row. */
@Directive({
  selector: "[kuiQuestionnaireActions]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "questionnaire-actions",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class QuestionnaireActions {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(questionnaire.actions, this.sx())
  )
}

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/**
 * A navigation button, drawn as React's: a Button's look over the questionnaire's own, shown only
 * where it applies (Previous after the first item, Skip on an optional one, Next before the last,
 * Submit on it).
 */
@Directive({
  host: {
    "[attr.data-size]": "size()",
    "[attr.data-variant]": "variant()",
    "[attr.size]": "null",
    "[attr.variant]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
    "(click)": "press($event)",
  },
})
abstract class Navigation {
  protected abstract readonly kind: QuestionnaireNavigation
  protected abstract readonly own: typeof questionnaire.previous
  readonly size = input<ButtonVariants["size"]>("default")
  abstract readonly variant: () => ButtonVariants["variant"]
  readonly disabled = input(false, { transform: booleanAttribute })
  /** Its tab stop while shown; hidden, it takes none. */
  readonly tabIndex = input(undefined, {
    alias: "tabindex",
    transform: (value: number | string | undefined) =>
      value === undefined || value === "" ? undefined : Number(value),
  })
  readonly type = input<"button" | "reset" | "submit">()
  readonly sx = input<SxInput>()
  readonly #root = injectQuestionnaire("QuestionnaireNavigation")
  /** Its words when it is given no content: "Previous", "Skip", "Next" or "Submit". */
  protected readonly labels = injectLabels("questionnaire")
  protected readonly part = computed(() =>
    partSx(
      [button({ size: this.size(), variant: this.variant() }), this.own],
      this.sx()
    )
  )

  constructor() {
    hostAttributes(
      this.#root.read(() =>
        this.#root.questionnaire.navigationAttributes(this.kind, {
          disabled: this.disabled(),
          tabIndex: this.tabIndex(),
          type: this.type(),
        })
      )
    )
  }

  protected press(event: MouseEvent) {
    if (this.kind !== "submit") this.#root.questionnaire.press(this.kind, event)
  }
}

@Component({
  selector: "button[kuiQuestionnairePrevious]",
  providers: [provideSxPart()],
  host: { "data-slot": "questionnaire-previous" },
  template: `<ng-content>{{ labels().previous }}</ng-content>`,
})
class QuestionnairePrevious extends Navigation {
  protected readonly kind = "previous"
  protected readonly own = questionnaire.previous
  readonly variant = input<ButtonVariants["variant"]>("outline")
}

@Component({
  selector: "button[kuiQuestionnaireSkip]",
  providers: [provideSxPart()],
  host: { "data-slot": "questionnaire-skip" },
  template: `<ng-content>{{ labels().skip }}</ng-content>`,
})
class QuestionnaireSkip extends Navigation {
  protected readonly kind = "skip"
  protected readonly own = questionnaire.skip
  readonly variant = input<ButtonVariants["variant"]>("outline")
}

@Component({
  selector: "button[kuiQuestionnaireNext]",
  providers: [provideSxPart()],
  host: { "data-slot": "questionnaire-next" },
  template: `<ng-content>{{ labels().next }}</ng-content>`,
})
class QuestionnaireNext extends Navigation {
  protected readonly kind = "next"
  protected readonly own = questionnaire.next
  readonly variant = input<ButtonVariants["variant"]>("default")
}

@Component({
  selector: "button[kuiQuestionnaireSubmit]",
  providers: [provideSxPart()],
  host: { "data-slot": "questionnaire-submit" },
  template: `<ng-content>{{ labels().submit }}</ng-content>`,
})
class QuestionnaireSubmit extends Navigation {
  protected readonly kind = "submit"
  protected readonly own = questionnaire.next
  readonly variant = input<ButtonVariants["variant"]>("default")
}

export {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
}
export type {
  QuestionnaireItemDefinition,
  QuestionnaireItemStatus,
  QuestionnaireShortcutMode,
} from "../../../lib/questionnaire"
