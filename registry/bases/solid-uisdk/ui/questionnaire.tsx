import { createEffect, omit, Show } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"

import { IconPlaceholder } from "./icon-placeholder"
import { questionnaireId } from "../../../lib/questionnaire"
import type {
  QuestionnaireAttributes,
  QuestionnaireInputType,
  QuestionnaireItemDefinition,
  QuestionnaireItemStatus,
  QuestionnaireNavigation,
  QuestionnaireProgressState,
  QuestionnaireShortcutMode,
} from "../../../lib/questionnaire"
import {
  QuestionnaireChoiceContext,
  QuestionnaireContext,
  QuestionnaireItemContext,
  createQuestionnaireChoice,
  createQuestionnaireInput,
  createQuestionnaireItem,
  createQuestionnaireRoot,
  useQuestionnaire,
  useQuestionnaireItem,
} from "../../../lib/solid2/questionnaire"
import { withDefaults } from "../../../lib/solid2/with-defaults"
import { button } from "../../../styles/button.styles"
import { input } from "../../../styles/input.styles"
import { questionnaire } from "../../../styles/questionnaire.styles"
import { useLabels } from "../../../lib/solid2/labels-provider"

type Own<E extends HTMLElement> = Omit<JSX.HTMLAttributes<E>, "class"> & {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
}

/**
 * A part drawn as the caller's own element (React's `render`), given a function returning the
 * part's attributes and its look, the caller's own over them, as Ark UI's `asChild`:
 * `asChild={(props) => <CardTitle {...props()} />}`.
 */
export type QuestionnaireAsChild<State = undefined> = (
  props: (userProps?: Record<string, unknown>) => Record<string, unknown>,
  state: State
) => JSX.Element

/** An attribute's text: Solid 2 takes `false` for an attribute removed. */
const text = (value: unknown) => (typeof value === "string" ? value : undefined)

/** The part's attributes and look, the caller's own over them. */
const asChildProps =
  (own: () => Record<string, unknown>) =>
  (userProps: Record<string, unknown> = {}) => ({ ...own(), ...userProps })

function Questionnaire(
  props: Omit<Own<HTMLFormElement>, "onSubmit" | "onReset" | "onKeyDown"> & {
    defaultItem?: string | undefined
    /** The active item, held by the caller, which `onItemChange` asks to move. */
    item?: string | undefined
    items?: readonly QuestionnaireItemDefinition[] | undefined
    noValidate?: boolean | undefined
    onItemChange?: ((item: string) => void) | undefined
    shortcuts?: QuestionnaireShortcutMode | undefined
    /** The form submitted, once every item is answered or skipped. */
    onSubmit?: JSX.EventHandler<HTMLFormElement, SubmitEvent> | undefined
    onReset?: JSX.EventHandler<HTMLFormElement, Event> | undefined
    onKeyDown?: JSX.EventHandler<HTMLFormElement, KeyboardEvent> | undefined
  }
) {
  const local = withDefaults({ noValidate: true }, props)
  const rest = omit(
    local,
    "defaultItem",
    "item",
    "items",
    "noValidate",
    "onItemChange",
    "shortcuts",
    "onSubmit",
    "onReset",
    "onKeyDown",
    "class",
    "sx",
    "children"
  )
  const root = createQuestionnaireRoot(() => ({
    defaultItem: local.defaultItem,
    item: local.item,
    items: local.items,
    noValidate: local.noValidate,
    onItemChange: local.onItemChange,
    shortcuts: local.shortcuts,
  }))
  const logic = root.questionnaire
  return (
    <QuestionnaireContext value={root}>
      <form
        ref={(form) => logic.setForm(form)}
        {...root.read(() => logic.attributes())}
        data-slot="questionnaire"
        {...rest}
        {...styleProps(local.class, questionnaire.root, local.sx)}
        onKeyDown={(event) => {
          local.onKeyDown?.(event)
          logic.keyDown(event)
        }}
        onReset={(event) => {
          local.onReset?.(event)
          logic.reset(event)
        }}
        onSubmit={(event) => {
          if (logic.submit(event)) local.onSubmit?.(event)
        }}
      >
        {local.children}
      </form>
    </QuestionnaireContext>
  )
}

function QuestionnaireProgress(
  props: Omit<Own<HTMLDivElement>, "children"> & {
    /** The caller's element in place of the bar's, given its props and the progress. */
    asChild?: QuestionnaireAsChild<QuestionnaireProgressState> | undefined
    /** What the bar shows, or a function of the progress; its label by default. */
    children?:
      | JSX.Element
      | ((state: QuestionnaireProgressState) => JSX.Element)
      | undefined
  }
) {
  const local = props
  const rest = omit(local, "asChild", "class", "sx", "children")
  const { questionnaire: logic, read } = useQuestionnaire(
    "QuestionnaireProgress"
  )
  const progress = () => read(() => logic.progress())
  const state = () => read(() => logic.state())
  /** The progress as getters, which the caller's markup follows as it changes. */
  const progressState: QuestionnaireProgressState = {
    get current() {
      return state().current
    },
    get first() {
      return state().first
    },
    get last() {
      return state().last
    },
    get total() {
      return state().total
    },
  }
  const own = () => ({
    ...progress().attributes,
    "data-slot": "questionnaire-progress",
    ...rest,
    ...styleProps(local.class, questionnaire.progress, local.sx),
  })
  return (
    <Show
      when={local.asChild}
      keyed
      fallback={
        <div {...own()}>
          {typeof local.children === "function"
            ? local.children(progressState)
            : (local.children ?? progress().label)}
        </div>
      }
    >
      {(asChild) => asChild(asChildProps(own), progressState)}
    </Show>
  )
}

function QuestionnaireItem(
  props: Own<HTMLFieldSetElement> & {
    name: string
    disabled?: boolean | undefined
    /** The caller's own verdict, as a schema's. */
    invalid?: boolean | undefined
    multiple?: boolean | undefined
    required?: boolean | undefined
    onStatusChange?: ((status: QuestionnaireItemStatus) => void) | undefined
  }
) {
  const local = props
  const rest = omit(
    local,
    "name",
    "disabled",
    "invalid",
    "multiple",
    "required",
    "onStatusChange",
    "aria-describedby",
    "aria-keyshortcuts",
    "class",
    "sx",
    "children"
  )
  const { read, item } = createQuestionnaireItem("QuestionnaireItem", () => ({
    name: local.name,
    disabled: local.disabled,
    invalid: local.invalid,
    multiple: local.multiple,
    required: local.required,
    onStatusChange: local.onStatusChange,
  }))
  return (
    <QuestionnaireItemContext value={item}>
      <fieldset
        ref={(element) => item.setElement(element)}
        {...read(() =>
          item.attributes({
            describedBy: text(local["aria-describedby"]),
            keyShortcuts: text(local["aria-keyshortcuts"]),
          })
        )}
        data-slot="questionnaire-item"
        {...rest}
        {...styleProps(local.class, questionnaire.item, local.sx)}
      >
        {local.children}
      </fieldset>
    </QuestionnaireItemContext>
  )
}

function QuestionnaireTitle(
  props: Own<HTMLLegendElement> & {
    /** The caller's element in place of the legend, given its props. */
    asChild?: QuestionnaireAsChild | undefined
  }
) {
  const local = props
  const rest = omit(local, "asChild", "class", "sx", "children")
  useQuestionnaireItem("QuestionnaireTitle")
  const own = () => ({
    "data-slot": "questionnaire-title",
    ...rest,
    ...styleProps(local.class, questionnaire.title, local.sx),
  })
  return (
    <Show
      when={local.asChild}
      keyed
      fallback={<legend {...own()}>{local.children}</legend>}
    >
      {(asChild) => asChild(asChildProps(own), undefined)}
    </Show>
  )
}

function QuestionnaireDescription(
  props: Own<HTMLParagraphElement> & {
    /** The caller's element in place of the paragraph, given its props. */
    asChild?: QuestionnaireAsChild | undefined
  }
) {
  const local = props
  const rest = omit(local, "id", "asChild", "class", "sx", "children")
  const { item } = useQuestionnaireItem("QuestionnaireDescription")
  const ownId = questionnaireId()
  const id = () => text(local.id) ?? ownId
  // It describes the item while it is drawn.
  createEffect(id, (value) => item.addDescription(value))
  const own = () => ({
    id: id(),
    "data-slot": "questionnaire-description",
    ...rest,
    ...styleProps(local.class, questionnaire.description, local.sx),
  })
  return (
    <Show
      when={local.asChild}
      keyed
      fallback={<p {...own()}>{local.children}</p>}
    >
      {(asChild) => asChild(asChildProps(own), undefined)}
    </Show>
  )
}

function QuestionnaireChoices(props: Own<HTMLDivElement>) {
  const local = props
  const rest = omit(local, "class", "sx", "children")
  const { read, item } = useQuestionnaireItem("QuestionnaireChoices")
  return (
    <div
      {...read(() => item.choicesAttributes())}
      data-slot="questionnaire-choices"
      {...rest}
      {...styleProps(local.class, questionnaire.choices, local.sx)}
    >
      {local.children}
    </div>
  )
}

function QuestionnaireChoice(
  props: Omit<Own<HTMLLabelElement>, "onChange"> & {
    value: string
    /** Its checked state, held by the caller, which follows `onChange`. */
    checked?: boolean | undefined
    defaultChecked?: boolean | undefined
    disabled?: boolean | undefined
    /** Its input's `change`; a handler preventing it keeps the choice as it was. */
    onChange?: JSX.EventHandler<HTMLInputElement, Event> | undefined
  }
) {
  const local = props
  const rest = omit(
    local,
    "value",
    "checked",
    "defaultChecked",
    "disabled",
    "onChange",
    "class",
    "sx",
    "children"
  )
  const { choice, read } = createQuestionnaireChoice(() => ({
    value: local.value,
    checked: local.checked,
    defaultChecked: local.defaultChecked,
    disabled: local.disabled,
  }))
  const shortcut = () => read(() => choice.state().shortcut)
  return (
    <QuestionnaireChoiceContext value={choice}>
      <label
        {...read(() => choice.attributes())}
        data-slot="questionnaire-choice"
        {...rest}
        {...styleProps(local.class, questionnaire.choice, local.sx)}
      >
        <input
          ref={(element) => choice.setElement(element)}
          {...(read(() => choice.inputAttributes()) as QuestionnaireAttributes)}
          data-slot="questionnaire-choice-input"
          {...styleProps(questionnaire.choiceInput)}
          onChange={(event) => {
            local.onChange?.(event)
            choice.change(event)
          }}
        />
        <span
          aria-hidden="true"
          data-slot="questionnaire-choice-indicator"
          {...styleProps(questionnaire.indicator)}
        >
          <span
            data-slot="questionnaire-choice-indicator-dot"
            {...styleProps(questionnaire.dot, questionnaire.dotDark)}
          />
          <IconPlaceholder
            data-slot="questionnaire-choice-indicator-check"
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
            {...styleProps(questionnaire.check)}
          />
        </span>
        <span
          data-slot="questionnaire-choice-label"
          {...styleProps(questionnaire.label)}
        >
          {local.children}
        </span>
        <span
          aria-hidden="true"
          hidden={shortcut() === null}
          data-shortcut={shortcut() ?? undefined}
          data-slot="questionnaire-choice-shortcut"
          {...styleProps(questionnaire.shortcut)}
        >
          {shortcut()}
        </span>
      </label>
    </QuestionnaireChoiceContext>
  )
}

function QuestionnaireChoiceDescription(props: Own<HTMLSpanElement>) {
  const local = props
  const rest = omit(local, "class", "sx", "children")
  return (
    <span
      data-slot="questionnaire-choice-description"
      {...rest}
      {...styleProps(local.class, questionnaire.choiceDescription, local.sx)}
    >
      {local.children}
    </span>
  )
}

function QuestionnaireInput(
  props: Omit<
    JSX.InputHTMLAttributes<HTMLInputElement>,
    "class" | "type" | "value" | "form" | "name"
  > & {
    class?: string | undefined
    sx?: Sx | undefined
    defaultValue?: string | number | undefined
    disabled?: boolean | undefined
    type?: QuestionnaireInputType | undefined
    /** Its value, held by the caller, which follows `onInput`. */
    value?: string | number | undefined
  }
) {
  const local = props
  const rest = omit(
    local,
    "defaultValue",
    "disabled",
    "type",
    "value",
    "onInput",
    "class",
    "sx"
  )
  const { input: answer, read } = createQuestionnaireInput(() => ({
    defaultValue: local.defaultValue,
    disabled: local.disabled,
    type: local.type,
    value: local.value,
  }))
  return (
    <div
      data-slot="questionnaire-input-wrapper"
      {...styleProps(questionnaire.inputWrapper)}
    >
      <input
        ref={(element) => answer.setElement(element)}
        {...(read(() => answer.attributes()) as QuestionnaireAttributes)}
        {...(local.value === undefined ? {} : { value: local.value })}
        data-slot="questionnaire-input"
        {...rest}
        {...styleProps(local.class, input, questionnaire.input, local.sx)}
        onInput={(event) => {
          const own = local.onInput
          if (typeof own === "function") own(event)
          answer.input(event)
        }}
      />
    </div>
  )
}

function QuestionnaireError(props: Own<HTMLParagraphElement>) {
  const local = props
  const rest = omit(local, "id", "class", "sx", "children")
  const { item, read } = useQuestionnaireItem("QuestionnaireError")
  const ownId = questionnaireId()
  const id = () => text(local.id) ?? ownId
  // It describes the item while the item is invalid.
  createEffect(id, (value) => item.addError(value))
  const error = () => read(() => item.error(id()))
  return (
    <p
      {...error().attributes}
      data-slot="questionnaire-error"
      {...rest}
      {...styleProps(local.class, questionnaire.error, local.sx)}
    >
      {local.children ?? error().message}
    </p>
  )
}

function QuestionnaireActions(props: Own<HTMLDivElement>) {
  const local = props
  const rest = omit(local, "class", "sx", "children")
  return (
    <div
      data-slot="questionnaire-actions"
      {...rest}
      {...styleProps(local.class, questionnaire.actions, local.sx)}
    >
      {local.children}
    </div>
  )
}

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

type NavigationProps = Omit<
  JSX.ButtonHTMLAttributes<HTMLButtonElement>,
  "class" | "type" | "tabIndex" | "onClick"
> & {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  size?: ButtonVariants["size"] | undefined
  variant?: ButtonVariants["variant"] | undefined
  disabled?: boolean | undefined
  /** Its tab stop while shown; hidden, it takes none. */
  tabIndex?: number | undefined
  type?: "button" | "reset" | "submit" | undefined
  onClick?: JSX.EventHandler<HTMLButtonElement, MouseEvent> | undefined
}

/**
 * A navigation button, drawn as React's: a Button's look over the questionnaire's own. `part` is
 * its name in an error; its words are the labels' unless it is given children.
 */
function navigation(
  kind: QuestionnaireNavigation,
  part: string,
  variant: ButtonVariants["variant"],
  look: Sx,
  props: NavigationProps
) {
  const local = withDefaults({ size: "default", variant } as const, props)
  const rest = omit(
    local,
    "size",
    "variant",
    "disabled",
    "tabIndex",
    "type",
    "onClick",
    "class",
    "sx",
    "children"
  )
  const labels = useLabels("questionnaire")
  const { questionnaire: logic, read } = useQuestionnaire(
    `Questionnaire${part}`
  )
  return (
    <button
      {...read(() =>
        logic.navigationAttributes(kind, {
          disabled: local.disabled,
          tabIndex: local.tabIndex,
          type: local.type,
        })
      )}
      data-slot={`questionnaire-${kind}`}
      data-size={local.size}
      data-variant={local.variant}
      {...rest}
      {...styleProps(
        local.class,
        button({ size: local.size, variant: local.variant }),
        look,
        local.sx
      )}
      onClick={(event) => {
        local.onClick?.(event)
        if (kind !== "submit") logic.press(kind, event)
      }}
    >
      {local.children ?? labels()[kind]}
    </button>
  )
}

function QuestionnairePrevious(props: NavigationProps) {
  return navigation(
    "previous",
    "Previous",
    "outline",
    questionnaire.previous,
    props
  )
}

function QuestionnaireSkip(props: NavigationProps) {
  return navigation("skip", "Skip", "outline", questionnaire.skip, props)
}

function QuestionnaireNext(props: NavigationProps) {
  return navigation("next", "Next", "default", questionnaire.next, props)
}

function QuestionnaireSubmit(props: NavigationProps) {
  return navigation("submit", "Submit", "default", questionnaire.next, props)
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
