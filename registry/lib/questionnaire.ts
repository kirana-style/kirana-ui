/**
 * A multi-step questionnaire's logic, without a framework: shadcn/ui's `@shadcn/react/questionnaire`
 * (MIT), its behaviour and the attributes its parts write, written once for Vue's, Svelte's,
 * Solid's and Angular's parts, which bind to it (`lib/<framework>/questionnaire.ts`). React's parts
 * draw on that package itself.
 *
 * One `createQuestionnaire()` per form holds its items, their answers and the active item. A part
 * registers what it draws (`addItem`, then `addChoice` or `addInput` on the item), gives its props
 * again whenever they change (`setProps`) and its element once it is drawn (`setElement`), and reads
 * its state and attributes back. Every change calls the listeners `subscribe` adds, which a binding
 * turns into its framework's reactivity. What waits for the page to be drawn (focus moving to the
 * item just shown, a skipped last item submitting, a caller told of a status) runs through the
 * binding's `schedule`.
 *
 * An answer's element is the native `<input>` it draws and an item's its `<fieldset>`: the logic
 * reads their checked state and value, orders them by their place in the page, focuses them and
 * clicks a choice for its shortcut, as the browser's own controls do. It reads no global of the
 * DOM's, so it runs where there is none.
 *
 * The words it writes (the progress bar's, an item's error) are the `questionnaire` labels, which
 * a binding gives from its framework's labels provider: the English of `labels.ts` without one.
 */
import { LABELS } from "./labels"
import type { Labels } from "./labels"

export type QuestionnaireItemStatus = "unanswered" | "answered" | "skipped"
export type QuestionnaireShortcutMode = "letters" | "numbers"

export type QuestionnaireChoiceDefinition = {
  disabled?: boolean | undefined
  value: string
}

/** An item as `items` lists it: its name, and what the questionnaire knows before it is drawn. */
export type QuestionnaireItemDefinition = {
  choices?: readonly QuestionnaireChoiceDefinition[] | undefined
  disabled?: boolean | undefined
  name: string
  required?: boolean | undefined
}

export type QuestionnaireRootState = {
  current: number
  first: boolean
  last: boolean
  total: number
}

export type QuestionnaireProgressState = QuestionnaireRootState

export type QuestionnaireItemState = {
  active: boolean
  disabled: boolean
  invalid: boolean
  multiple: boolean
  required: boolean
  status: QuestionnaireItemStatus
}

export type QuestionnaireChoicesState = {
  shortcuts: QuestionnaireShortcutMode | null
}

export type QuestionnaireChoiceState = {
  checked: boolean
  disabled: boolean
  invalid: boolean
  shortcut: string | null
  type: "checkbox" | "radio"
}

export type QuestionnaireInputState = {
  disabled: boolean
  filled: boolean
  invalid: boolean
}

export type QuestionnaireNavigationState = {
  disabled: boolean
  shortcut: "Enter" | null
  status: QuestionnaireItemStatus | null
  visible: boolean
}

export type QuestionnaireInputType =
  | "date"
  | "datetime-local"
  | "email"
  | "month"
  | "number"
  | "password"
  | "search"
  | "tel"
  | "text"
  | "time"
  | "url"
  | "week"

/** The navigation buttons: Previous, Skip, Next and Submit. */
export type QuestionnaireNavigation = "previous" | "skip" | "next" | "submit"

/** The root's props, as `Questionnaire` takes them. */
export type QuestionnaireOptions = {
  defaultItem?: string | undefined
  /** The active item, held by the caller; `onItemChange` asks it to move. */
  item?: string | undefined
  items?: readonly QuestionnaireItemDefinition[] | undefined
  /** The browser's own validation of a filled answer runs only when this is `false`. */
  noValidate?: boolean | undefined
  onItemChange?: ((item: string) => void) | undefined
  shortcuts?: QuestionnaireShortcutMode | undefined
}

export type QuestionnaireItemOptions = {
  disabled?: boolean | undefined
  invalid?: boolean | undefined
  multiple?: boolean | undefined
  name: string
  onStatusChange?: ((status: QuestionnaireItemStatus) => void) | undefined
  required?: boolean | undefined
}

export type QuestionnaireChoiceOptions = {
  /** Its checked state, held by the caller, which follows its `change` event. */
  checked?: boolean | undefined
  defaultChecked?: boolean | undefined
  disabled?: boolean | undefined
  value: string
}

type InputValue = string | number | readonly string[]

export type QuestionnaireInputOptions = {
  defaultValue?: InputValue | undefined
  disabled?: boolean | undefined
  type?: QuestionnaireInputType | undefined
  /** Its value, held by the caller, which follows its `input` event. */
  value?: InputValue | undefined
}

/**
 * The attributes a part writes, by their HTML names: a string, a number, or a boolean for a
 * boolean attribute or property (`hidden`, `checked`); `undefined` leaves one out.
 */
export type QuestionnaireAttributes = Record<
  string,
  string | number | boolean | undefined
>

/** Runs a task once the page shows the change just made. */
export type QuestionnaireSchedule = (task: () => void) => void

/** The words a questionnaire writes itself, its group of the labels. */
export type QuestionnaireLabels = Labels["questionnaire"]

type Answer = {
  id: string
  item: Item
  kind: "choice" | "input"
  element: HTMLInputElement | null
  /** The answer's own `disabled`, before its item's. */
  ownDisabled: boolean
  value: string
  /** A choice's checked state when the caller holds it. */
  checked: boolean | undefined
  defaultChecked: boolean
  /** An input's value when the caller holds it. */
  inputValue: InputValue | undefined
  defaultValue: InputValue | undefined
  /** An input's own filled state, when the caller does not hold its value. */
  filled: boolean
  inputType: QuestionnaireInputType
  /** What a held answer last told its item, and on which reset: told again only when either moves. */
  synced: { selected: boolean; reset: number } | undefined
}

type Item = {
  name: string
  disabled: boolean
  required: boolean
  multiple: boolean
  /** The caller's own verdict (`invalid`), beside the questionnaire's. */
  externallyInvalid: boolean
  onStatusChange: ((status: QuestionnaireItemStatus) => void) | undefined
  element: HTMLElement | null
  answers: Answer[]
  /** The answers chosen, by id: one, or several on a `multiple` item. */
  selected: string[]
  defaults: string[]
  skipped: boolean
  /** Whether moving on from it was tried, after which an unanswered item shows its error. */
  attempted: boolean
  resetVersion: number
  descriptions: string[]
  errors: string[]
  /** The status its caller was last told. */
  reported: QuestionnaireItemStatus
}

export type QuestionnaireChoice = {
  setProps: (options: QuestionnaireChoiceOptions) => void
  setElement: (element: HTMLInputElement | null) => void
  state: () => QuestionnaireChoiceState
  /** The choice's own element's attributes (its label), from its state. */
  attributes: () => QuestionnaireAttributes
  /** Its native input's attributes, `checked` among them. */
  inputAttributes: () => QuestionnaireAttributes
  /** Its input's `change`, after the caller's own handler: nothing when that prevented it. */
  change: (event: Event) => void
  remove: () => void
}

export type QuestionnaireInput = {
  setProps: (options: QuestionnaireInputOptions) => void
  setElement: (element: HTMLInputElement | null) => void
  state: () => QuestionnaireInputState
  attributes: () => QuestionnaireAttributes
  /** Its `input` event, after the caller's own handler: nothing when that prevented it. */
  input: (event: Event) => void
  remove: () => void
}

export type QuestionnaireItem = {
  setProps: (options: QuestionnaireItemOptions) => void
  setElement: (element: HTMLElement | null) => void
  state: () => QuestionnaireItemState
  /** The fieldset's attributes, the caller's own `aria-describedby` and `aria-keyshortcuts` added. */
  attributes: (own?: {
    describedBy?: string | undefined
    keyShortcuts?: string | undefined
  }) => QuestionnaireAttributes
  /** A description of the item, which describes it while drawn. */
  addDescription: (id: string) => () => void
  /** An error of the item, which describes it while the item is invalid. */
  addError: (id: string) => () => void
  /** The error's attributes and its text when the caller gives none. */
  error: (id: string) => {
    attributes: QuestionnaireAttributes
    message: string
  }
  choicesAttributes: () => QuestionnaireAttributes
  addChoice: (options: QuestionnaireChoiceOptions) => QuestionnaireChoice
  addInput: (options: QuestionnaireInputOptions) => QuestionnaireInput
  remove: () => void
}

export type Questionnaire = {
  /** Calls `listener` after every change; returns what stops it. */
  subscribe: (listener: () => void) => () => void
  setProps: (options: QuestionnaireOptions) => void
  setForm: (form: HTMLFormElement | null) => void
  state: () => QuestionnaireRootState
  /** The form's attributes: its state, its shortcuts and `novalidate`. */
  attributes: () => QuestionnaireAttributes
  /** The progress bar's attributes and the label it shows when the caller gives none. */
  progress: () => {
    attributes: QuestionnaireAttributes
    label: string | undefined
  }
  addItem: (options: QuestionnaireItemOptions) => QuestionnaireItem
  navigation: (
    kind: QuestionnaireNavigation,
    disabled?: boolean
  ) => QuestionnaireNavigationState
  /** A navigation button's attributes, from its state and the caller's `tabIndex` and `type`. */
  navigationAttributes: (
    kind: QuestionnaireNavigation,
    own?: {
      disabled?: boolean | undefined
      tabIndex?: number | undefined
      type?: "button" | "reset" | "submit" | undefined
    }
  ) => QuestionnaireAttributes
  /** Previous, Skip or Next pressed, after the caller's own handler: nothing when that prevented it. */
  press: (
    kind: Exclude<QuestionnaireNavigation, "submit">,
    event?: Event
  ) => void
  /** The form's `keydown`: the questionnaire's keys, after the caller's own handler. */
  keyDown: (event: KeyboardEvent) => void
  /**
   * The form's `submit`: whether the caller's handler runs. With an item still unanswered it
   * does not, the submission is prevented and that item shown.
   */
  submit: (event: Event) => boolean
  /** The form's `reset`, after the caller's own handler: nothing when that prevented it. */
  reset: (event: Event) => void
}

// The keys that confirm an answer, as upstream's.
const CONFIRM_KEYS = "Meta+Enter Control+Enter"

let lastId = 0

/** An id for an element of a questionnaire, unique in the page. */
export function questionnaireId(): string {
  lastId += 1
  return `kui-questionnaire-${lastId}`
}

export function hasInputValue(value: unknown): boolean {
  if (Array.isArray(value)) {
    return value.some((item) => String(item).trim().length > 0)
  }
  return (
    value !== undefined && value !== null && String(value).trim().length > 0
  )
}

/** The keys a shortcut mode assigns, in order: A to Z, or 1 to 9. */
export function getShortcutKeys(
  shortcuts: QuestionnaireShortcutMode | null
): string[] {
  if (shortcuts === "letters") {
    return Array.from({ length: 26 }, (_, index) =>
      String.fromCharCode(65 + index)
    )
  }
  if (shortcuts === "numbers") {
    return Array.from({ length: 9 }, (_, index) => String(index + 1))
  }
  return []
}

export function getShortcutFromKey(
  key: string,
  shortcuts: QuestionnaireShortcutMode
): string | null {
  const normalizedKey = shortcuts === "letters" ? key.toUpperCase() : key
  return getShortcutKeys(shortcuts).includes(normalizedKey)
    ? normalizedKey
    : null
}

function answerKeyShortcuts(shortcut: string | null, filled: boolean) {
  return (
    [shortcut, filled ? "Enter" : null].filter(Boolean).join(" ") || undefined
  )
}

/**
 * Each enabled choice's shortcut, by its value, from an item's definition: the keys in the order
 * the definition lists its choices.
 */
export function getShortcutByChoiceValue(
  item: QuestionnaireItemDefinition | undefined,
  shortcuts: QuestionnaireShortcutMode | null
): Map<string, string> {
  const shortcutByChoiceValue = new Map<string, string>()
  if (!item || !shortcuts) return shortcutByChoiceValue
  const keys = getShortcutKeys(shortcuts)
  let shortcutIndex = 0
  for (const choice of item.choices ?? []) {
    if (choice.disabled) continue
    const shortcut = keys[shortcutIndex]
    if (!shortcut) break
    shortcutByChoiceValue.set(choice.value, shortcut)
    shortcutIndex += 1
  }
  return shortcutByChoiceValue
}

/** Whether a key pressed in `element` types into it: a text field, a select, an editable region. */
export function isTextEntryTarget(element: Element): boolean {
  const tag = element.localName
  if (tag === "textarea" || tag === "select") return true
  if (tag === "input") {
    return !["button", "checkbox", "radio", "reset", "submit"].includes(
      (element as HTMLInputElement).type
    )
  }
  return (element as HTMLElement).isContentEditable === true
}

function isRadioTarget(element: Element) {
  return (
    element.localName === "input" &&
    (element as HTMLInputElement).type === "radio"
  )
}

/** `Node.DOCUMENT_POSITION_PRECEDING` and `_FOLLOWING`. */
const PRECEDING = 2
const FOLLOWING = 4

/** In the page's order; those not drawn yet keep the order they came in. */
function byPosition<T>(list: readonly T[], element: (each: T) => Node | null) {
  return [...list].sort((first, second) => {
    const a = element(first)
    const b = element(second)
    if (!a || !b || a === b) return 0
    const position = a.compareDocumentPosition(b)
    if (position & FOLLOWING) return -1
    if (position & PRECEDING) return 1
    return 0
  })
}

/**
 * A part's state as its element's data attributes, as upstream's parts write them: a boolean
 * present when true, any other value as text. `mapping` names a key's own attributes.
 */
function dataAttributes(
  state: Record<string, unknown>,
  mapping: Record<string, (value: never) => QuestionnaireAttributes> = {}
): QuestionnaireAttributes {
  const attributes: QuestionnaireAttributes = {}
  for (const [key, value] of Object.entries(state)) {
    const own = mapping[key]
    if (own) {
      Object.assign(attributes, own(value as never))
      continue
    }
    const name = `data-${key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
    if (typeof value === "boolean") attributes[name] = value ? "" : undefined
    else if (value !== null && value !== undefined)
      attributes[name] = String(value)
  }
  return attributes
}

const presence = (name: string, other: string) => (value: boolean) => ({
  [`data-${name}`]: value ? "" : undefined,
  [`data-${other}`]: value ? undefined : "",
})
const checkedAttributes = presence("checked", "unchecked")

/**
 * A questionnaire's logic: its items, answers and active item. `labels` is called each time the
 * progress or an error is read, so a binding's reactive read follows a provider whose labels change.
 */
export function createQuestionnaire(
  initial: QuestionnaireOptions,
  schedule: QuestionnaireSchedule = queueMicrotask,
  labels: () => QuestionnaireLabels = () => LABELS.questionnaire
): Questionnaire {
  let options = initial
  let collection = collectionOf(options.items)
  let uncontrolledItem: string | null = initialItemName(
    collection,
    options.defaultItem
  )
  let form: HTMLFormElement | null = null
  let items: Item[] = []
  let pendingFocus: { name: string; target: "invalid" | "item" } | null = null
  let reconciling = false
  const listeners = new Set<() => void>()

  const controlled = () => options.item !== undefined
  const activeName = () =>
    controlled() ? (options.item ?? null) : uncontrolledItem
  const shortcuts = () => options.shortcuts ?? null
  const nativeValidation = () => options.noValidate === false

  // An item and its answers.

  const answerDisabled = (answer: Answer) =>
    answer.item.disabled || answer.ownDisabled
  /** The answers drawn, in the page's order. */
  const controlsOf = (item: Item) =>
    byPosition(
      item.answers.filter((answer) => answer.element),
      (answer) => answer.element
    )
  const answersOf = (item: Item) =>
    controlsOf(item).filter((answer) => !answerDisabled(answer))
  const statusOf = (item: Item): QuestionnaireItemStatus => {
    if (item.skipped) return "skipped"
    return answersOf(item).some((answer) => item.selected.includes(answer.id))
      ? "answered"
      : "unanswered"
  }
  const validOf = (item: Item) => {
    const status = statusOf(item)
    return (
      item.disabled ||
      (status === "skipped" && !item.required) ||
      (!item.externallyInvalid && status === "answered")
    )
  }
  const invalidOf = (item: Item) =>
    !item.disabled &&
    !(statusOf(item) === "skipped" && !item.required) &&
    (item.externallyInvalid || (item.attempted && !validOf(item)))
  const activeOf = (item: Item) => !item.disabled && activeName() === item.name

  const shortcutByChoiceValueOf = (item: Item) =>
    collection
      ? getShortcutByChoiceValue(
          collection.itemByName.get(item.name),
          shortcuts()
        )
      : null
  const shortcutByAnswerIdOf = (item: Item) => {
    if (collection) return new Map<string, string>()
    const keys = getShortcutKeys(shortcuts())
    return new Map(
      answersOf(item)
        .filter((answer) => answer.kind === "choice")
        .slice(0, keys.length)
        .map((answer, index) => [answer.id, keys[index]!])
    )
  }
  const shortcutOf = (answer: Answer) =>
    shortcutByChoiceValueOf(answer.item)?.get(answer.value) ??
    shortcutByAnswerIdOf(answer.item).get(answer.id) ??
    null

  const checkedOf = (answer: Answer) =>
    answer.checked !== undefined
      ? statusOf(answer.item) === "skipped"
        ? false
        : answer.checked
      : answer.item.selected.includes(answer.id)
  const filledOf = (answer: Answer) =>
    answer.inputValue !== undefined
      ? hasInputValue(answer.inputValue)
      : answer.filled
  const answerFilled = (answer: Answer) => {
    const element = answer.element
    if (!element) return false
    if (answer.kind === "choice") return element.checked
    return element.hasAttribute("name") && hasInputValue(element.value)
  }

  // The root's items.

  /** The items drawn and enabled, in the page's order, the last registered of a name. */
  const runtimeItems = () =>
    byPosition(
      items.filter(
        (item, index) =>
          !item.disabled &&
          !items.slice(index + 1).some((later) => later.name === item.name)
      ),
      (item) => item.element
    )
  const runtimeItem = (name: string | null) =>
    name === null
      ? undefined
      : runtimeItems().find((item) => item.name === name)
  /** The items navigation steps through: `items`' enabled ones, or those drawn. */
  const logicalItems = (): readonly { name: string }[] =>
    collection?.enabledItems ?? runtimeItems()
  const currentIndex = () => {
    const name = activeName()
    return logicalItems().findIndex((item) => item.name === name)
  }
  const activeItem = () =>
    currentIndex() < 0 ? undefined : runtimeItem(activeName())
  const rootState = (): QuestionnaireRootState => {
    const total = logicalItems().length
    const index = currentIndex()
    return {
      current: index < 0 ? 0 : index + 1,
      first: total > 0 && index === 0,
      last: total > 0 && index === total - 1,
      total,
    }
  }
  const activeRequired = () => {
    if (currentIndex() < 0) return null
    const name = activeName()
    const definition = name ? collection?.itemByName.get(name) : undefined
    return definition
      ? Boolean(definition.required)
      : (activeItem()?.required ?? false)
  }
  const activeStatus = (): QuestionnaireItemStatus | null => {
    if (currentIndex() < 0) return null
    const item = activeItem()
    return item ? statusOf(item) : activeName() ? "unanswered" : null
  }

  // Changes.

  function changed() {
    for (const item of items) {
      const status = statusOf(item)
      if (status === item.reported) continue
      item.reported = status
      const tell = item.onStatusChange
      if (tell) schedule(() => tell(status))
    }
    for (const listener of listeners) listener()
    if (reconciling) return
    reconciling = true
    schedule(reconcile)
  }

  /** An active item that is not in the list moves to the first that is. */
  function reconcile() {
    reconciling = false
    const logical = logicalItems()
    if (logical.length === 0 || currentIndex() >= 0) return
    if (!controlled() && activeName() === null) {
      uncontrolledItem = logical[0]!.name
      changed()
      return
    }
    setItem(logical[0]!.name)
  }

  function setItem(next: string, target: "invalid" | "item" = "item") {
    if (next === activeName()) return
    pendingFocus = { name: next, target }
    if (!controlled()) uncontrolledItem = next
    options.onItemChange?.(next)
    changed()
    schedule(flushFocus)
  }

  /** Focus moves to the item that became active, once it is shown. */
  function flushFocus() {
    const pending = pendingFocus
    if (!pending || pending.name !== activeName()) return
    pendingFocus = null
    const item = activeItem()
    if (!item) return
    if (pending.target === "invalid") focusInvalid(item)
    else item.element?.focus()
  }

  function focusInvalid(item: Item) {
    const element = item.element
    if (!element) return
    const selectedInput = element.querySelector<HTMLInputElement>(
      "input[data-filled][name]:not(:disabled)"
    )
    const firstControl = element.querySelector<HTMLElement>(
      "input:not([type=hidden]):not(:disabled), textarea:not(:disabled)"
    )
    ;(selectedInput ?? firstControl ?? element).focus()
  }

  function validate(item: Item) {
    item.attempted = true
    changed()
    if (!validOf(item)) return false
    if (!nativeValidation()) return true
    const invalidAnswer = answersOf(item).find(
      (answer) =>
        answerFilled(answer) &&
        answer.element?.willValidate &&
        !answer.element.validity.valid
    )
    if (!invalidAnswer) return true
    invalidAnswer.element?.focus()
    invalidAnswer.element?.reportValidity()
    return false
  }

  function select(item: Item, id: string, selected: boolean) {
    if (!selected) {
      item.selected = item.selected.filter((each) => each !== id)
    } else if (!item.multiple) {
      item.selected = [id]
    } else if (!item.selected.includes(id)) {
      item.selected = [...item.selected, id]
    }
  }

  /** A reader's answer: it un-skips the item. */
  function selectFromInteraction(item: Item, id: string, selected: boolean) {
    item.skipped = false
    select(item, id, selected)
    changed()
  }

  /** A held answer the caller changed: one chosen un-skips its item. */
  function syncHeld(answer: Answer, selected: boolean) {
    const synced = answer.synced
    const reset = answer.item.resetVersion
    if (synced && synced.selected === selected && synced.reset === reset)
      return false
    answer.synced = { selected, reset }
    if (selected) answer.item.skipped = false
    select(answer.item, answer.id, selected)
    return true
  }

  function skipItem(item: Item) {
    if (item.required) return
    item.selected = []
    item.skipped = true
    changed()
  }

  function resetItem(item: Item) {
    item.attempted = false
    item.skipped = false
    item.selected = item.multiple
      ? [...item.defaults]
      : item.defaults.slice(0, 1)
    item.resetVersion += 1
    for (const answer of item.answers) {
      if (answer.kind === "input" && answer.inputValue === undefined)
        answer.filled = hasInputValue(answer.defaultValue)
      if (answer.kind === "choice" && answer.checked !== undefined)
        syncHeld(answer, answer.checked)
      if (answer.kind === "input" && answer.inputValue !== undefined)
        syncHeld(answer, hasInputValue(answer.inputValue))
    }
  }

  // Navigation.

  function goPrevious() {
    const index = currentIndex()
    if (index <= 0) return
    setItem(logicalItems()[index - 1]!.name)
  }

  function goNext() {
    const item = activeItem()
    const index = currentIndex()
    if (!item || index >= logicalItems().length - 1) return
    if (!validate(item)) {
      focusInvalid(item)
      return
    }
    setItem(logicalItems()[index + 1]!.name)
  }

  function confirmCurrent() {
    const item = activeItem()
    if (!item) return
    if (!validate(item)) {
      focusInvalid(item)
      return
    }
    if (rootState().last) {
      form?.requestSubmit()
      return
    }
    setItem(logicalItems()[currentIndex() + 1]!.name)
  }

  function skipCurrent() {
    const item = activeItem()
    if (!item || item.required) return
    skipItem(item)
    if (!rootState().last) {
      setItem(logicalItems()[currentIndex() + 1]!.name)
      return
    }
    // Once the skipped answers have left the form.
    schedule(() => form?.requestSubmit())
  }

  // Answers moved between with the keyboard.

  function answerByShortcut(item: Item, shortcut: string) {
    const answers = answersOf(item)
    const byValue = shortcutByChoiceValueOf(item)
    if (byValue) {
      const value = [...byValue].find(([, each]) => each === shortcut)?.[0]
      return (
        answers.find(
          (answer) => answer.kind === "choice" && answer.value === value
        ) ?? null
      )
    }
    const id = [...shortcutByAnswerIdOf(item)].find(
      ([, each]) => each === shortcut
    )?.[0]
    return answers.find((answer) => answer.id === id) ?? null
  }

  function moveAnswerFocus(
    item: Item,
    current: Element,
    direction: "next" | "previous"
  ) {
    const answers = answersOf(item)
    const index = answers.findIndex((answer) => answer.element === current)
    const currentAnswer = index < 0 ? null : (answers[index] ?? null)
    const emptyNavigableInput =
      currentAnswer?.kind === "input" &&
      ["email", "password", "search", "tel", "text", "url"].includes(
        currentAnswer.element?.type ?? ""
      ) &&
      !hasInputValue(currentAnswer.element?.value)
    if (
      !answers.length ||
      (isTextEntryTarget(current) && !emptyNavigableInput) ||
      (index < 0 && current !== item.element)
    )
      return false
    const nextAnswer =
      index < 0
        ? (answers.find(answerFilled) ??
          (direction === "next" ? answers[0] : answers[answers.length - 1]))
        : answers[
            (index + (direction === "next" ? 1 : -1) + answers.length) %
              answers.length
          ]
    if (!nextAnswer?.element || nextAnswer.element === current) return false
    if (
      index >= 0 &&
      isRadioTarget(current) &&
      isRadioTarget(nextAnswer.element)
    )
      return false
    nextAnswer.element.focus()
    if (nextAnswer.kind === "choice" && isRadioTarget(nextAnswer.element))
      nextAnswer.element.click()
    return true
  }

  function keyDown(event: KeyboardEvent) {
    const item = activeItem()
    const target = event.target as Element | null
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.keyCode === 229 ||
      !item ||
      !target ||
      typeof target.localName !== "string"
    )
      return

    if (
      event.key === "Enter" &&
      (event.metaKey || event.ctrlKey) &&
      !event.altKey &&
      !event.shiftKey
    ) {
      event.preventDefault()
      if (!event.repeat) confirmCurrent()
      return
    }

    if (event.metaKey || event.ctrlKey || event.altKey) return

    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const moved = moveAnswerFocus(
        item,
        target,
        event.key === "ArrowDown" ? "next" : "previous"
      )
      if (moved) {
        event.preventDefault()
        return
      }
    }

    if (
      (event.key === "ArrowLeft" || event.key === "ArrowRight") &&
      !isTextEntryTarget(target) &&
      !isRadioTarget(target)
    ) {
      event.preventDefault()
      if (event.repeat) return
      if (event.key === "ArrowLeft") goPrevious()
      else if (statusOf(item) !== "unanswered") goNext()
      return
    }

    if (event.key === "Enter") {
      const answer = answersOf(item).find((each) => each.element === target)
      if (!answer) return
      event.preventDefault()
      if (!event.repeat && answerFilled(answer)) confirmCurrent()
      return
    }

    const mode = shortcuts()
    if (!mode || isTextEntryTarget(target)) return
    const shortcut = getShortcutFromKey(event.key, mode)
    const answer = shortcut ? answerByShortcut(item, shortcut) : null
    if (!answer?.element) return
    event.preventDefault()
    if (event.repeat) return
    answer.element.focus()
    if (answer.kind === "choice") answer.element.click()
  }

  function navigation(
    kind: QuestionnaireNavigation,
    disabled = false
  ): QuestionnaireNavigationState {
    const { first, last, total } = rootState()
    const visible =
      kind === "previous"
        ? total > 1 && !first
        : kind === "skip"
          ? activeRequired() === false
          : kind === "next"
            ? total > 1 && !last
            : total > 0 && last
    const shortcut = kind === "next" || kind === "submit" ? "Enter" : null
    return {
      disabled,
      shortcut: visible && !disabled ? shortcut : null,
      status: activeStatus(),
      visible,
    }
  }

  // Registration.

  function addItem(itemOptions: QuestionnaireItemOptions): QuestionnaireItem {
    const item: Item = {
      name: itemOptions.name,
      disabled: Boolean(itemOptions.disabled),
      required: Boolean(itemOptions.required),
      multiple: Boolean(itemOptions.multiple),
      externallyInvalid: Boolean(itemOptions.invalid),
      onStatusChange: itemOptions.onStatusChange,
      element: null,
      answers: [],
      selected: [],
      defaults: [],
      skipped: false,
      attempted: false,
      resetVersion: 0,
      descriptions: [],
      errors: [],
      reported: "unanswered",
    }
    items = [...items, item]
    changed()

    const addAnswer = (answer: Answer, defaultSelected: boolean) => {
      item.answers = [...item.answers, answer]
      if (defaultSelected) {
        item.defaults = [...item.defaults, answer.id]
        if (!item.multiple) {
          if (!item.selected.length) item.selected = [answer.id]
        } else if (!item.selected.includes(answer.id)) {
          item.selected = [...item.selected, answer.id]
        }
      }
    }
    const removeAnswer = (answer: Answer) => {
      item.answers = item.answers.filter((each) => each !== answer)
      item.defaults = item.defaults.filter((each) => each !== answer.id)
      item.selected = item.selected.filter((each) => each !== answer.id)
      changed()
    }
    const setDefault = (answer: Answer, defaultSelected: boolean) => {
      const has = item.defaults.includes(answer.id)
      if (defaultSelected && !has) item.defaults = [...item.defaults, answer.id]
      if (!defaultSelected && has)
        item.defaults = item.defaults.filter((each) => each !== answer.id)
    }

    return {
      setProps(next) {
        const wasMultiple = item.multiple
        item.name = next.name
        item.disabled = Boolean(next.disabled)
        item.required = Boolean(next.required)
        item.multiple = Boolean(next.multiple)
        item.externallyInvalid = Boolean(next.invalid)
        item.onStatusChange = next.onStatusChange
        // An item that stops taking several answers keeps its first.
        if (wasMultiple && !item.multiple) {
          const kept = answersOf(item).find((answer) =>
            item.selected.includes(answer.id)
          )
          item.selected = kept ? [kept.id] : []
        }
        changed()
      },
      setElement(element) {
        if (item.element === element) return
        item.element = element
        changed()
      },
      state: () => ({
        active: activeOf(item),
        disabled: item.disabled,
        invalid: invalidOf(item),
        multiple: item.multiple,
        required: item.required,
        status: statusOf(item),
      }),
      attributes(own = {}) {
        const active = activeOf(item)
        const invalid = invalidOf(item)
        const status = statusOf(item)
        const { first, last } = rootState()
        const describedBy =
          [
            ...item.descriptions,
            ...(invalid ? item.errors : []),
            own.describedBy,
          ]
            .filter(Boolean)
            .join(" ") || undefined
        const keyShortcuts =
          [
            own.keyShortcuts,
            active ? CONFIRM_KEYS : undefined,
            active && answersOf(item).length ? "ArrowUp ArrowDown" : undefined,
            active && !first ? "ArrowLeft" : undefined,
            active && !last && status !== "unanswered"
              ? "ArrowRight"
              : undefined,
          ]
            .filter(Boolean)
            .join(" ") || undefined
        return {
          ...dataAttributes(
            {
              active,
              disabled: item.disabled,
              invalid,
              multiple: item.multiple,
              required: item.required,
              status,
            },
            {
              active: (value: boolean) => ({
                "data-active": value ? "" : undefined,
              }),
            }
          ),
          "aria-describedby": describedBy,
          "aria-invalid": invalid ? "true" : undefined,
          "aria-keyshortcuts": keyShortcuts,
          disabled: item.disabled,
          hidden: !active,
          inert: !active,
          tabindex: -1,
        }
      },
      addDescription(id) {
        if (!item.descriptions.includes(id))
          item.descriptions = [...item.descriptions, id]
        changed()
        return () => {
          item.descriptions = item.descriptions.filter((each) => each !== id)
          changed()
        }
      },
      addError(id) {
        if (!item.errors.includes(id)) item.errors = [...item.errors, id]
        changed()
        return () => {
          item.errors = item.errors.filter((each) => each !== id)
          changed()
        }
      },
      error(id) {
        const invalid = invalidOf(item)
        return {
          attributes: {
            ...dataAttributes({ invalid }),
            hidden: !invalid,
            id,
            role: invalid ? "alert" : undefined,
          },
          message: item.required
            ? labels().requiredError
            : labels().optionalError,
        }
      },
      choicesAttributes: () => dataAttributes({ shortcuts: shortcuts() }),
      addChoice(choiceOptions) {
        const answer: Answer = {
          id: questionnaireId(),
          item,
          kind: "choice",
          element: null,
          ownDisabled: Boolean(choiceOptions.disabled),
          value: choiceOptions.value,
          checked: choiceOptions.checked,
          defaultChecked: Boolean(choiceOptions.defaultChecked),
          inputValue: undefined,
          defaultValue: undefined,
          filled: false,
          inputType: "text",
          synced: undefined,
        }
        addAnswer(answer, answer.defaultChecked)
        if (answer.checked !== undefined) syncHeld(answer, answer.checked)
        changed()
        /** The native reset's target, the questionnaire's own default or the caller's value. */
        const writeDefault = () => {
          if (answer.element)
            answer.element.defaultChecked =
              answer.checked ?? answer.defaultChecked
        }
        const state = (): QuestionnaireChoiceState => {
          const disabled = answerDisabled(answer)
          return {
            checked: checkedOf(answer),
            disabled,
            invalid: invalidOf(item),
            shortcut: shortcutOf(answer),
            type: item.multiple ? "checkbox" : "radio",
          }
        }
        const attributes = () =>
          dataAttributes(state(), { checked: checkedAttributes })
        return {
          setProps(next) {
            answer.value = next.value
            answer.ownDisabled = Boolean(next.disabled)
            answer.checked = next.checked
            answer.defaultChecked = Boolean(next.defaultChecked)
            setDefault(answer, answer.defaultChecked)
            if (answer.checked === undefined) answer.synced = undefined
            else syncHeld(answer, answer.checked)
            writeDefault()
            changed()
          },
          setElement(element) {
            if (answer.element === element) return
            answer.element = element
            writeDefault()
            changed()
          },
          state,
          attributes,
          inputAttributes() {
            const own = state()
            return {
              ...attributes(),
              "aria-invalid": own.invalid ? "true" : undefined,
              "aria-keyshortcuts": answerKeyShortcuts(
                own.shortcut,
                !own.disabled && own.checked
              ),
              checked: own.checked,
              disabled: own.disabled,
              id: answer.id,
              name: statusOf(item) === "skipped" ? undefined : item.name,
              required:
                item.required &&
                !item.multiple &&
                !answersOf(item).some((each) => each.kind === "input"),
              type: own.type,
              value: answer.value,
            }
          },
          change(event) {
            if (event.defaultPrevented) return
            const checked = (event.target as HTMLInputElement).checked
            if (answer.checked === undefined) {
              selectFromInteraction(item, answer.id, checked)
              return
            }
            if (statusOf(item) === "skipped" && answer.checked === checked)
              selectFromInteraction(item, answer.id, answer.checked)
          },
          remove: () => removeAnswer(answer),
        }
      },
      addInput(inputOptions) {
        const answer: Answer = {
          id: questionnaireId(),
          item,
          kind: "input",
          element: null,
          ownDisabled: Boolean(inputOptions.disabled),
          value: "",
          checked: undefined,
          defaultChecked: false,
          inputValue: inputOptions.value,
          defaultValue: inputOptions.defaultValue,
          filled: hasInputValue(inputOptions.defaultValue),
          inputType: inputOptions.type ?? "text",
          synced: undefined,
        }
        addAnswer(answer, hasInputValue(answer.defaultValue))
        if (answer.inputValue !== undefined)
          syncHeld(answer, hasInputValue(answer.inputValue))
        changed()
        /** The native reset's target: the default, or the caller's value. */
        const writeDefault = () => {
          const element = answer.element
          if (!element) return
          const value = answer.inputValue ?? answer.defaultValue
          if (value !== undefined) element.defaultValue = String(value)
        }
        const state = (): QuestionnaireInputState => ({
          disabled: answerDisabled(answer),
          filled: filledOf(answer),
          invalid: invalidOf(item),
        })
        return {
          setProps(next) {
            answer.ownDisabled = Boolean(next.disabled)
            answer.inputValue = next.value
            answer.defaultValue = next.defaultValue
            answer.inputType = next.type ?? "text"
            setDefault(answer, hasInputValue(answer.defaultValue))
            if (answer.inputValue === undefined) answer.synced = undefined
            else syncHeld(answer, hasInputValue(answer.inputValue))
            writeDefault()
            changed()
          },
          setElement(element) {
            if (answer.element === element) return
            answer.element = element
            writeDefault()
            changed()
          },
          state,
          attributes() {
            const own = state()
            const selected = item.selected.includes(answer.id)
            return {
              ...dataAttributes(own, {
                filled: (value: boolean) => ({
                  "data-empty": value ? undefined : "",
                  "data-filled": value ? "" : undefined,
                }),
              }),
              "aria-invalid": own.invalid ? "true" : undefined,
              "aria-keyshortcuts": answerKeyShortcuts(
                null,
                !own.disabled && own.filled && selected
              ),
              disabled: own.disabled,
              // Out of the form while another answer is the item's.
              form: selected ? undefined : "",
              id: answer.id,
              name: selected ? item.name : undefined,
              type: answer.inputType,
            }
          },
          input(event) {
            if (event.defaultPrevented || answer.inputValue !== undefined)
              return
            const filled =
              (event.target as HTMLInputElement).value.trim().length > 0
            answer.filled = filled
            selectFromInteraction(item, answer.id, filled)
          },
          remove: () => removeAnswer(answer),
        }
      },
      remove() {
        items = items.filter((each) => each !== item)
        changed()
      },
    }
  }

  return {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    setProps(next) {
      const before = activeName()
      const itemsChanged = next.items !== options.items
      options = next
      if (itemsChanged) collection = collectionOf(next.items)
      // Until an item is active, the defaults name it: a framework may give its props after the
      // questionnaire is made (Angular sets inputs once its parts exist).
      if (uncontrolledItem === null)
        uncontrolledItem = initialItemName(collection, next.defaultItem)
      const after = activeName()
      // An item the caller moved to takes focus once shown.
      if (controlled() && after !== before) {
        if (pendingFocus?.name === after) schedule(flushFocus)
        else {
          pendingFocus = null
          schedule(() => activeItem()?.element?.focus())
        }
      }
      changed()
    },
    setForm(element) {
      form = element
    },
    state: rootState,
    attributes() {
      return {
        ...dataAttributes(rootState()),
        "data-shortcuts": shortcuts() ?? undefined,
        novalidate: options.noValidate ?? true,
      }
    },
    progress() {
      const state = rootState()
      const words = labels()
      const label = state.total
        ? words.progress(state.current, state.total)
        : undefined
      return {
        attributes: {
          ...dataAttributes(state),
          "aria-label": words.progressLabel,
          "aria-live": "polite",
          "aria-valuemax": state.total || undefined,
          "aria-valuemin": state.total ? 1 : undefined,
          "aria-valuenow": state.total ? state.current : undefined,
          "aria-valuetext": label,
          role: "progressbar",
        },
        label,
      }
    },
    addItem,
    navigation,
    navigationAttributes(kind, own = {}) {
      const state = navigation(kind, own.disabled)
      return {
        ...dataAttributes(state, {
          visible: presence("visible", "hidden"),
        }),
        "aria-hidden": state.visible ? undefined : "true",
        "aria-keyshortcuts": state.shortcut ?? undefined,
        disabled: state.disabled,
        hidden: !state.visible,
        inert: !state.visible,
        tabindex: state.visible ? own.tabIndex : -1,
        type: own.type ?? (kind === "submit" ? "submit" : "button"),
      }
    },
    press(kind, event) {
      if (event?.defaultPrevented) return
      if (kind === "previous") goPrevious()
      else if (kind === "skip") skipCurrent()
      else goNext()
    },
    keyDown,
    submit(event) {
      const ordered = collection
        ? collection.enabledItems.flatMap((definition) => {
            const item = runtimeItem(definition.name)
            return item ? [item] : []
          })
        : runtimeItems()
      const firstInvalid = ordered.find((item) => !validate(item))
      if (!firstInvalid) return true
      event.preventDefault()
      setItem(firstInvalid.name, "invalid")
      if (firstInvalid.name === activeName()) {
        focusInvalid(firstInvalid)
        pendingFocus = null
      }
      return false
    },
    reset(event) {
      if (event.defaultPrevented) return
      for (const item of items) resetItem(item)
      const resetName = collection
        ? initialItemName(collection, options.defaultItem)
        : (runtimeItems().find((item) => item.name === options.defaultItem)
            ?.name ?? runtimeItems()[0]?.name)
      changed()
      if (resetName) setItem(resetName)
      // After the browser's own reset, which follows this event: each choice as the questionnaire
      // holds it.
      setTimeout(() => {
        for (const item of items)
          for (const answer of item.answers)
            if (answer.kind === "choice" && answer.element)
              answer.element.checked = checkedOf(answer)
      })
    },
  }
}

type Collection = {
  enabledItems: readonly QuestionnaireItemDefinition[]
  itemByName: ReadonlyMap<string, QuestionnaireItemDefinition>
}

function collectionOf(
  items: readonly QuestionnaireItemDefinition[] | undefined
): Collection | null {
  if (items === undefined) return null
  return {
    enabledItems: items.filter((item) => !item.disabled),
    itemByName: new Map(items.map((item) => [item.name, item])),
  }
}

/** `defaultItem` when it names an enabled item, else the first enabled one. */
function initialItemName(
  collection: Collection | null,
  defaultItem: string | undefined
): string | null {
  if (!collection) return defaultItem ?? null
  const definition = defaultItem
    ? collection.itemByName.get(defaultItem)
    : undefined
  if (definition && !definition.disabled) return definition.name
  return collection.enabledItems[0]?.name ?? null
}
