/**
 * The questionnaire's logic (`lib/questionnaire.ts`) for Svelte's parts: `Questionnaire` creates
 * it and sets it in context, an item and a choice set their own, and a part reads its state and
 * attributes through `read`, inside a `$derived`, which follows every change.
 */
import { getContext, onDestroy, setContext, tick, untrack } from "svelte"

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

type Root = {
  questionnaire: Questionnaire
  /** A value read through the questionnaire: in a `$derived`, it follows every change. */
  read: <T>(value: () => T) => T
}

const ROOT = Symbol("questionnaire")
const ITEM = Symbol("questionnaire-item")
const CHOICE = Symbol("questionnaire-choice")

function required<T>(value: T | undefined, part: string, root: string): T {
  if (value === undefined)
    throw new Error(`${part} must be used within a ${root} component.`)
  return value
}

/** Props given again whenever one changes, without the change it makes being read back. */
function follow<T>(options: () => T, apply: (next: T) => void) {
  $effect.pre(() => {
    const next = options()
    untrack(() => apply(next))
  })
}

/**
 * The root's logic, given its props, set in context for every part inside it. Its words are the
 * labels provider's around the root.
 */
export function createQuestionnaireRoot(options: () => QuestionnaireOptions) {
  const questionnaire = createQuestionnaire(
    untrack(options),
    (task) => {
      void tick().then(task)
    },
    useLabels("questionnaire")
  )
  let version = $state(0)
  // A part registers as it is created, inside its parent's block: the count moves untracked.
  onDestroy(
    questionnaire.subscribe(() =>
      untrack(() => {
        version += 1
      })
    )
  )
  follow(options, (next) => questionnaire.setProps(next))
  const read = <T>(value: () => T) => {
    void version
    return value()
  }
  const root: Root = { questionnaire, read }
  setContext(ROOT, root)
  return root
}

/** The root's logic, for a part inside it. */
export function useQuestionnaire(part: string): Root {
  return required(getContext<Root | undefined>(ROOT), part, "Questionnaire")
}

/** An item registered with its root while it is drawn, set in context for its answers and texts. */
export function createQuestionnaireItem(
  part: string,
  options: () => QuestionnaireItemOptions
) {
  const root = useQuestionnaire(part)
  const item = root.questionnaire.addItem(untrack(options))
  follow(options, (next) => item.setProps(next))
  onDestroy(() => item.remove())
  setContext(ITEM, item)
  return { ...root, item }
}

/** The item a part sits in. */
export function useQuestionnaireItem(part: string) {
  const root = useQuestionnaire(part)
  const item = required(
    getContext<QuestionnaireItem | undefined>(ITEM),
    part,
    "QuestionnaireItem"
  )
  return { ...root, item }
}

/** A choice registered with its item while it is drawn. */
export function createQuestionnaireChoice(
  options: () => QuestionnaireChoiceOptions
) {
  const { read, item } = useQuestionnaireItem("QuestionnaireChoice")
  const choice = item.addChoice(untrack(options))
  follow(options, (next) => choice.setProps(next))
  onDestroy(() => choice.remove())
  setContext(CHOICE, choice)
  return { choice, read }
}

/** The choice a part sits in. */
export function useQuestionnaireChoice(part: string): QuestionnaireChoice {
  return required(
    getContext<QuestionnaireChoice | undefined>(CHOICE),
    part,
    "QuestionnaireChoice"
  )
}

/** A free-text answer registered with its item while it is drawn. */
export function createQuestionnaireInput(
  options: () => QuestionnaireInputOptions
) {
  const { read, item } = useQuestionnaireItem("QuestionnaireInput")
  const input = item.addInput(untrack(options))
  follow(options, (next) => input.setProps(next))
  onDestroy(() => input.remove())
  return { input, read }
}

/** An element given to the logic while drawn (`{@attach}`). */
export const attachTo =
  <E extends Element>(setElement: (element: E | null) => void) =>
  (element: E) => {
    setElement(element)
    return () => setElement(null)
  }

/**
 * What a part's `asChild` snippet is given: a function returning the part's attributes and its
 * look, with the caller's own over them (classes joined, both handlers run, `null` taking one
 * away), as Ark UI's Svelte parts give theirs. The caller spreads it on its own element:
 *
 *   {#snippet asChild(props)}<span {...props()} class={props().class}>…</span>{/snippet}
 */
export type PartProps = (
  props?: Record<string, unknown>
) => Record<string, unknown>

const isHandler = (key: string, value: unknown) =>
  /^on[a-z]/.test(key) && typeof value === "function"

/** A part's props function, from its attributes and its look (Kirana's `props()`, merged). */
export function partProps(
  attributes: Record<string, unknown>,
  look: {
    className?: string | undefined
    style?: Record<string, string> | undefined
  }
): PartProps {
  const own: Record<string, unknown> = {
    ...attributes,
    class: look.className,
    style: look.style
      ? Object.entries(look.style)
          .map(([property, value]) => `${property}: ${value}`)
          .join("; ")
      : undefined,
  }
  return (props = {}) => {
    const result = { ...own }
    for (const [key, value] of Object.entries(props)) {
      const before = result[key]
      if (isHandler(key, before) && isHandler(key, value)) {
        result[key] = (...args: unknown[]) => {
          ;(before as (...args: unknown[]) => void)(...args)
          ;(value as (...args: unknown[]) => void)(...args)
        }
      } else if (key === "class" && before && value) {
        result[key] = [before, value]
      } else if (key === "style" && before && value) {
        result[key] = `${String(before)}; ${String(value)}`
      } else if (value !== undefined) {
        result[key] = value
      }
    }
    return result
  }
}
