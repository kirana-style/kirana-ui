/**
 * The questionnaire's logic (`lib/questionnaire.ts`) for Solid 2's parts: `Questionnaire` creates
 * it and provides it, an item and a choice provide their own, and a part reads its state and
 * attributes through `read`, which a tracking scope (JSX, a memo) follows through every change.
 *
 * The logic holds its own state and answers at once; a signal beside it is bumped on every change,
 * from a part's body too (a part registers as it is created). Solid 2 applies a write at its next
 * flush: what waits for the page (focus moving to the item just shown) runs once it is flushed.
 */
import {
  createContext,
  createEffect,
  createSignal,
  flush,
  onCleanup,
  untrack,
  useContext,
} from "solid-js"

import { createQuestionnaire } from "../questionnaire"
import { useLabels } from "./labels-provider"
import type {
  Questionnaire,
  QuestionnaireChoice,
  QuestionnaireChoiceOptions,
  QuestionnaireInputOptions,
  QuestionnaireItem,
  QuestionnaireItemOptions,
  QuestionnaireOptions,
} from "../questionnaire"

export type QuestionnaireRoot = {
  questionnaire: Questionnaire
  /** A value read through the questionnaire: in a tracking scope, it follows every change. */
  read: <T>(value: () => T) => T
}

export const QuestionnaireContext = createContext<QuestionnaireRoot>()
export const QuestionnaireItemContext = createContext<QuestionnaireItem>()
export const QuestionnaireChoiceContext = createContext<QuestionnaireChoice>()

function required<T>(value: T | undefined, part: string, root: string): T {
  if (value === undefined)
    throw new Error(`${part} must be used within a ${root} component.`)
  return value
}

/** Props given again whenever one changes. */
function follow<T>(options: () => T, apply: (next: T) => void) {
  createEffect(options, apply, { defer: true })
}

/**
 * The root's logic, given its props, for `QuestionnaireContext`. Its words are the labels
 * provider's around the root.
 */
export function createQuestionnaireRoot(
  options: () => QuestionnaireOptions
): QuestionnaireRoot {
  const questionnaire = createQuestionnaire(
    untrack(options),
    (task) =>
      queueMicrotask(() => {
        flush()
        task()
      }),
    useLabels("questionnaire")
  )
  const [version, setVersion] = createSignal(0, { ownedWrite: true })
  onCleanup(questionnaire.subscribe(() => setVersion((value) => value + 1)))
  follow(options, (next) => questionnaire.setProps(next))
  return {
    questionnaire,
    read: (value) => {
      version()
      return value()
    },
  }
}

/** The root's logic, for a part inside it. */
export function useQuestionnaire(part: string): QuestionnaireRoot {
  return required(useContext(QuestionnaireContext), part, "Questionnaire")
}

/** An item registered with its root while it is drawn, for `QuestionnaireItemContext`. */
export function createQuestionnaireItem(
  part: string,
  options: () => QuestionnaireItemOptions
) {
  const root = useQuestionnaire(part)
  const item = root.questionnaire.addItem(untrack(options))
  follow(options, (next) => item.setProps(next))
  onCleanup(() => item.remove())
  return { ...root, item }
}

/** The item a part sits in. */
export function useQuestionnaireItem(part: string) {
  const root = useQuestionnaire(part)
  const item = required(
    useContext(QuestionnaireItemContext),
    part,
    "QuestionnaireItem"
  )
  return { ...root, item }
}

/** A choice registered with its item while it is drawn, for `QuestionnaireChoiceContext`. */
export function createQuestionnaireChoice(
  options: () => QuestionnaireChoiceOptions
) {
  const { read, item } = useQuestionnaireItem("QuestionnaireChoice")
  const choice = item.addChoice(untrack(options))
  follow(options, (next) => choice.setProps(next))
  onCleanup(() => choice.remove())
  return { choice, read }
}

/** A free-text answer registered with its item while it is drawn. */
export function createQuestionnaireInput(
  options: () => QuestionnaireInputOptions
) {
  const { read, item } = useQuestionnaireItem("QuestionnaireInput")
  const input = item.addInput(untrack(options))
  follow(options, (next) => input.setProps(next))
  onCleanup(() => input.remove())
  return { input, read }
}
