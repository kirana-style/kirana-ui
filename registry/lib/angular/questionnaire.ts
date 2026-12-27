/**
 * The questionnaire's logic (`lib/questionnaire.ts`) for Angular's parts: the root directive
 * creates it and provides it, an item and a choice provide their own, and a part reads its state
 * and attributes as signals, which follow every change. The attributes a part writes on its host
 * are many and change together, so `hostAttributes` writes them from one signal rather than a host
 * binding each.
 */
import {
  DestroyRef,
  ElementRef,
  EnvironmentInjector,
  InjectionToken,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
} from "@angular/core"
import type { Signal } from "@angular/core"

import { createQuestionnaire } from "../questionnaire"
import { injectLabels } from "./labels-provider"
import type {
  Questionnaire,
  QuestionnaireAttributes,
  QuestionnaireChoice,
  QuestionnaireItem,
  QuestionnaireOptions,
} from "../questionnaire"

export type QuestionnaireRoot = {
  questionnaire: Questionnaire
  /** A value read through the questionnaire, as a signal that follows every change. */
  read: <T>(value: () => T) => Signal<T>
}

export const QUESTIONNAIRE = new InjectionToken<QuestionnaireRoot>(
  "Questionnaire"
)
/** What an item part provides its answers and texts. */
export const QUESTIONNAIRE_ITEM = new InjectionToken<{
  readonly item: QuestionnaireItem
}>("QuestionnaireItem")
/** What a choice part provides the parts inside it. */
export const QUESTIONNAIRE_CHOICE = new InjectionToken<{
  readonly choice: QuestionnaireChoice
}>("QuestionnaireChoice")

/**
 * The root's logic, in a field initializer. Its props are given once the inputs are set
 * (`follow`), as are an item's and an answer's, which register at once with props of none. Its
 * words are the labels provider's around the root.
 */
export function createQuestionnaireRoot(
  options: () => QuestionnaireOptions
): QuestionnaireRoot {
  const injector = inject(Injector)
  const view = inject(DestroyRef)
  const environment = inject(EnvironmentInjector)
  const questionnaire = createQuestionnaire(
    {},
    (task) => {
      // Nothing waits for a page that is going: the questionnaire's own, or the whole app's, whose
      // parts unregister as they are destroyed.
      if (view.destroyed || environment.destroyed) return
      afterNextRender(task, { injector })
    },
    injectLabels("questionnaire")
  )
  const version = signal(0)
  questionnaire.subscribe(() => version.update((value) => value + 1))
  follow(options, (next) => questionnaire.setProps(next))
  return {
    questionnaire,
    read: (value) =>
      computed(() => {
        version()
        return value()
      }),
  }
}

/** Props given to the logic once the inputs are set, and whenever one changes. */
export function follow<T>(options: () => T, apply: (next: T) => void) {
  effect(() => {
    const next = options()
    untracked(() => apply(next))
  })
}

/** The questionnaire a part sits in. */
export function injectQuestionnaire(part: string): QuestionnaireRoot {
  const root = inject(QUESTIONNAIRE, { optional: true })
  if (!root)
    throw new Error(`${part} must be used within a Questionnaire component.`)
  return root
}

/** The item a part sits in. */
export function injectQuestionnaireItem(part: string): QuestionnaireItem {
  const item = inject(QUESTIONNAIRE_ITEM, { optional: true })
  if (!item)
    throw new Error(
      `${part} must be used within a QuestionnaireItem component.`
    )
  return item.item
}

/** The choice a part sits in. */
export function injectQuestionnaireChoice(part: string): QuestionnaireChoice {
  const choice = inject(QUESTIONNAIRE_CHOICE, { optional: true })
  if (!choice)
    throw new Error(
      `${part} must be used within a QuestionnaireChoice component.`
    )
  return choice.choice
}

/**
 * Writes `attributes` on an element, the host's by default or one of the part's own template once
 * drawn, and follows them: an attribute by its text, a boolean one present or not, `checked` and
 * a held `value` as the element's properties.
 */
export function hostAttributes(
  attributes: () => QuestionnaireAttributes,
  element: () => HTMLElement | undefined = constant(
    inject(ElementRef).nativeElement
  )
) {
  let previous: QuestionnaireAttributes = {}
  effect(() => {
    const target = element()
    if (!target) return
    const next = attributes()
    for (const name of Object.keys(previous))
      if (!(name in next)) write(target, name, undefined)
    for (const [name, value] of Object.entries(next))
      if (previous[name] !== value) write(target, name, value)
    previous = next
  })
}

const constant =
  <T>(value: T) =>
  () =>
    value

function write(
  element: HTMLElement,
  name: string,
  value: QuestionnaireAttributes[string]
) {
  if (name === "checked") {
    ;(element as HTMLInputElement).checked = value === true
    return
  }
  if (name === "value") {
    if (value !== undefined) (element as HTMLInputElement).value = String(value)
    return
  }
  if (value === undefined || value === false) element.removeAttribute(name)
  else element.setAttribute(name, value === true ? "" : String(value))
}

/**
 * Whether another of the registry's parts is on the host (`<div kuiCardTitle
 * kuiQuestionnaireTitle>`), as React renders a part as another (`render={<CardTitle />}`): that
 * part draws the look, the questionnaire's part its attributes, as two class bindings on one
 * element would not merge.
 */
export function hostedByAnotherPart(own: string): boolean {
  const element: HTMLElement = inject(ElementRef).nativeElement
  return element
    .getAttributeNames()
    .some((name) => name.startsWith("kui") && name !== own.toLowerCase())
}
