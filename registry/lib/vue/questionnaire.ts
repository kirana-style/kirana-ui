/**
 * The questionnaire's logic (`lib/questionnaire.ts`) for Vue's parts: `Questionnaire` creates and
 * provides it, an item and a choice provide their own, and a part reads its state and attributes as
 * computed values, which follow every change. `QuestionnairePart` draws a part's element, or with
 * `asChild` the caller's own in its place, as React's parts take a `render` element.
 */
import {
  cloneVNode,
  Comment,
  computed,
  defineComponent,
  Fragment,
  h,
  inject,
  nextTick,
  onBeforeUnmount,
  provide,
  shallowRef,
  Text,
  watch,
} from "vue"
import type { ComputedRef, InjectionKey, VNode } from "vue"

import { createQuestionnaire } from "../questionnaire"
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
  /** A value read through the questionnaire, recomputed on every change. */
  read: <T>(value: () => T) => ComputedRef<T>
}

const ROOT: InjectionKey<Root> = Symbol("questionnaire")
const ITEM: InjectionKey<QuestionnaireItem> = Symbol("questionnaire-item")
const CHOICE: InjectionKey<{
  choice: QuestionnaireChoice
  state: ComputedRef<ReturnType<QuestionnaireChoice["state"]>>
}> = Symbol("questionnaire-choice")

function required<T>(value: T | undefined, part: string, root: string): T {
  if (value === undefined)
    throw new Error(`${part} must be used within a ${root} component.`)
  return value
}

/** The root's logic, given its props: provided to every part inside it. */
export function provideQuestionnaire(options: () => QuestionnaireOptions) {
  const questionnaire = createQuestionnaire(options(), (task) => {
    void nextTick(task)
  })
  const version = shallowRef(0)
  onBeforeUnmount(
    questionnaire.subscribe(() => {
      version.value += 1
    })
  )
  watch(options, (next) => questionnaire.setProps(next))
  const read = <T>(value: () => T) =>
    computed(() => (void version.value, value()))
  const root = { questionnaire, read }
  provide(ROOT, root)
  return root
}

/** The root's logic, for a part inside it. */
export function useQuestionnaire(part: string): Root {
  return required(inject(ROOT, undefined), part, "Questionnaire")
}

/** An item registered with its root while it is drawn: provided to its answers and texts. */
export function provideQuestionnaireItem(
  part: string,
  options: () => QuestionnaireItemOptions
) {
  const root = useQuestionnaire(part)
  const item = root.questionnaire.addItem(options())
  watch(options, (next) => item.setProps(next))
  onBeforeUnmount(() => item.remove())
  provide(ITEM, item)
  return { ...root, item }
}

/** The item a part sits in. */
export function useQuestionnaireItem(part: string) {
  const root = useQuestionnaire(part)
  const item = required(inject(ITEM, undefined), part, "QuestionnaireItem")
  return { ...root, item }
}

/** A choice registered with its item while it is drawn: provided to the parts inside it. */
export function provideQuestionnaireChoice(
  options: () => QuestionnaireChoiceOptions
) {
  const { read, item } = useQuestionnaireItem("QuestionnaireChoice")
  const choice = item.addChoice(options())
  watch(options, (next) => choice.setProps(next))
  onBeforeUnmount(() => choice.remove())
  const state = read(() => choice.state())
  provide(CHOICE, { choice, state })
  return { choice, state, read }
}

/** The choice a part sits in. */
export function useQuestionnaireChoice(part: string) {
  return required(inject(CHOICE, undefined), part, "QuestionnaireChoice")
}

/** A free-text answer registered with its item while it is drawn. */
export function useQuestionnaireInput(
  options: () => QuestionnaireInputOptions
) {
  const { read, item } = useQuestionnaireItem("QuestionnaireInput")
  const input = item.addInput(options())
  watch(options, (next) => input.setProps(next))
  onBeforeUnmount(() => input.remove())
  return { input, read }
}

/** The first element among a slot's nodes: a slot passed on arrives as a fragment, read through. */
function firstElement(nodes: VNode[]): VNode | undefined {
  for (const node of nodes) {
    if (node.type === Comment || node.type === Text) continue
    if (node.type === Fragment)
      return Array.isArray(node.children)
        ? firstElement(node.children as VNode[])
        : undefined
    return node
  }
  return undefined
}

/** A component's element: its root, or the first element after a fragment's anchor. */
function elementOf(node: unknown): Element | null {
  let current = node as Node | null
  while (current && current.nodeType !== 1) current = current.nextSibling
  return current as Element | null
}

/**
 * A part's element (`as`), or with `asChild` the first element of its slot in its place, given the
 * part's attributes: the child's own win, its classes and listeners are added to the part's, as a
 * React part merges its props into a `render` element. A component given as the child (a card's
 * title) draws its own look, as the registry's components do under a React part, so it takes the
 * part's attributes but not its classes: its caller names the questionnaire's look on it
 * (`:sx="questionnaire.title"`) where React's page does. The part's `data-slot` is written on the
 * component's element once drawn, as React's `render` names it there, over the component's own.
 */
export const QuestionnairePart = defineComponent({
  name: "QuestionnairePart",
  inheritAttrs: false,
  props: {
    as: { type: String, required: true },
    asChild: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    return () => {
      const children = slots.default?.() ?? []
      if (!props.asChild) return h(props.as, attrs, children)
      const child = firstElement(children)
      if (!child) return null
      const own = child.props ?? {}
      const element = typeof child.type === "string"
      const extra: Record<string, unknown> = {}
      for (const [name, value] of Object.entries(attrs)) {
        if (name === "class" && !element) continue
        if (name in own && name !== "class" && name !== "style") continue
        extra[name] = value
      }
      const slot = attrs["data-slot"]
      if (!element && typeof slot === "string") {
        const name = (vnode: VNode) =>
          elementOf(vnode.el)?.setAttribute("data-slot", slot)
        extra.onVnodeMounted = name
        extra.onVnodeUpdated = name
      }
      return cloneVNode(child, extra, true)
    }
  },
})
