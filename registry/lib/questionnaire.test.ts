import { describe, expect, it, vi } from "vite-plus/test"

import { LABELS, withLabels } from "./labels"
import { createQuestionnaire } from "./questionnaire"
import type {
  QuestionnaireAttributes,
  QuestionnaireChoice,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireLabels,
  QuestionnaireOptions,
} from "./questionnaire"

/**
 * An element as the logic reads it, in Node: its place in the page is its number, its attributes
 * what its part last wrote, and a click checks it as the browser's controls do.
 */
class FakeElement {
  static next = 0
  readonly order = (FakeElement.next += 1)
  readonly attributes = new Map<string, unknown>()
  checked = false
  defaultChecked = false
  value = ""
  defaultValue = ""
  focused = 0
  onClick: (() => void) | undefined
  willValidate = false
  validity = { valid: true }
  isContentEditable = false
  constructor(
    readonly localName: string,
    public type = ""
  ) {}
  hasAttribute(name: string) {
    return this.attributes.get(name) !== undefined
  }
  focus() {
    this.focused += 1
  }
  click() {
    this.onClick?.()
  }
  reportValidity() {
    return this.validity.valid
  }
  querySelector() {
    return null
  }
  compareDocumentPosition(other: FakeElement) {
    return other.order > this.order ? 4 : 2
  }
}

/** Writes a part's attributes on its element, as a framework draws them. */
function draw(element: FakeElement, attributes: QuestionnaireAttributes) {
  element.attributes.clear()
  for (const [name, value] of Object.entries(attributes))
    if (value !== undefined && value !== false)
      element.attributes.set(name, value)
  if (typeof attributes.checked === "boolean")
    element.checked = attributes.checked
}

const event = (target: FakeElement, init: Partial<KeyboardEvent> = {}) => {
  let prevented = false
  return {
    target,
    get defaultPrevented() {
      return prevented
    },
    preventDefault() {
      prevented = true
    },
    isComposing: false,
    keyCode: 0,
    repeat: false,
    metaKey: false,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    key: "",
    ...init,
  } as unknown as KeyboardEvent
}

/** Runs what the logic scheduled, as a framework's next render does. */
const settle = () => new Promise((resolve) => setTimeout(resolve))

type Built = {
  item: QuestionnaireItem
  element: FakeElement
  choices: { choice: QuestionnaireChoice; element: FakeElement }[]
  input?: { input: QuestionnaireInput; element: FakeElement }
}

/** A questionnaire with its items drawn: each item's choices by value, and an input when asked. */
function build(
  options: QuestionnaireOptions,
  shape: {
    name: string
    values: string[]
    required?: boolean
    multiple?: boolean
    input?: boolean
    defaults?: string[]
    disabled?: boolean
  }[]
) {
  const questionnaire = createQuestionnaire(options, (task) => setTimeout(task))
  const form = { requestSubmit: vi.fn() }
  questionnaire.setForm(form as unknown as HTMLFormElement)
  const built: Record<string, Built> = {}
  for (const each of shape) {
    const item = questionnaire.addItem({
      name: each.name,
      required: each.required,
      multiple: each.multiple,
      disabled: each.disabled,
    })
    const element = new FakeElement("fieldset")
    item.setElement(element as unknown as HTMLElement)
    const choices = each.values.map((value) => {
      const choice = item.addChoice({
        value,
        defaultChecked: each.defaults?.includes(value),
      })
      const input = new FakeElement(
        "input",
        each.multiple ? "checkbox" : "radio"
      )
      input.onClick = () => {
        input.checked = each.multiple ? !input.checked : true
        choice.change(event(input))
      }
      choice.setElement(input as unknown as HTMLInputElement)
      return { choice, element: input }
    })
    built[each.name] = { item, element, choices }
    if (each.input) {
      const input = item.addInput({})
      const field = new FakeElement("input", "text")
      input.setElement(field as unknown as HTMLInputElement)
      built[each.name]!.input = { input, element: field }
    }
  }
  return { questionnaire, form, built }
}

/** Picks a choice as a reader does: its input checked, its change told. */
function pick(built: Built, value: string) {
  const index = built.choices.findIndex((_, at) => valueAt(built, at) === value)
  built.choices[index]!.element.click()
}
const valueAt = (built: Built, index: number) =>
  String(built.choices[index]!.choice.inputAttributes().value)

const three = [
  { name: "direction", values: ["a", "b", "c"], required: true },
  { name: "signals", values: ["x", "y"], multiple: true },
  { name: "timing", values: ["now", "later"], required: true },
]
const definitions = three.map(({ name, values, required }) => ({
  name,
  required,
  choices: values.map((value) => ({ value })),
}))

describe("the active item and progress", () => {
  it("opens on defaultItem and counts the items", () => {
    const { questionnaire } = build(
      { items: definitions, defaultItem: "signals" },
      three
    )
    expect(questionnaire.state()).toEqual({
      current: 2,
      first: false,
      last: false,
      total: 3,
    })
    expect(questionnaire.progress().label).toBe("Question 2 of 3")
    expect(questionnaire.progress().attributes).toMatchObject({
      role: "progressbar",
      "aria-valuenow": 2,
      "aria-valuemax": 3,
      "data-current": "2",
      "data-total": "3",
    })
  })

  it("shows only the active item", () => {
    const { built } = build({ items: definitions }, three)
    expect(built.direction!.item.attributes()).toMatchObject({
      hidden: false,
      inert: false,
      "data-active": "",
      "data-required": "",
      "data-status": "unanswered",
    })
    expect(built.signals!.item.attributes()).toMatchObject({
      hidden: true,
      inert: true,
      "data-active": undefined,
    })
  })

  it("shows each navigation button where upstream's shows it", () => {
    const { questionnaire, built } = build({ items: definitions }, three)
    const visible = () =>
      (["previous", "skip", "next", "submit"] as const).filter(
        (kind) => questionnaire.navigation(kind).visible
      )
    expect(visible()).toEqual(["next"])
    pick(built.direction!, "a")
    questionnaire.press("next")
    expect(visible()).toEqual(["previous", "skip", "next"])
    questionnaire.press("skip")
    expect(visible()).toEqual(["previous", "submit"])
    expect(questionnaire.navigationAttributes("submit")).toMatchObject({
      type: "submit",
      "aria-keyshortcuts": "Enter",
      "data-visible": "",
      "data-status": "unanswered",
    })
    expect(questionnaire.navigationAttributes("next")).toMatchObject({
      hidden: true,
      tabindex: -1,
      "aria-hidden": "true",
      "data-hidden": "",
    })
  })
})

describe("answering", () => {
  it("holds a required item until it is answered, then moves on", async () => {
    const onItemChange = vi.fn()
    const { questionnaire, built } = build(
      { items: definitions, onItemChange },
      three
    )
    questionnaire.press("next")
    expect(questionnaire.state().current).toBe(1)
    expect(built.direction!.item.state().invalid).toBe(true)
    expect(built.direction!.item.error("e").attributes).toMatchObject({
      hidden: false,
      role: "alert",
    })
    expect(built.direction!.item.error("e").message).toBe(
      "Choose an answer to continue."
    )
    pick(built.direction!, "b")
    expect(built.direction!.item.state()).toMatchObject({
      invalid: false,
      status: "answered",
    })
    questionnaire.press("next")
    expect(onItemChange).toHaveBeenCalledWith("signals")
    expect(questionnaire.state().current).toBe(2)
    await settle()
    expect(built.signals!.element.focused).toBe(1)
  })

  it("keeps one answer on a single item and several on a multiple one", () => {
    const { built } = build({ items: definitions }, three)
    pick(built.direction!, "a")
    pick(built.direction!, "c")
    expect(
      built.direction!.choices.map(({ choice }) => choice.state().checked)
    ).toEqual([false, false, true])
    expect(built.direction!.choices[2]!.choice.inputAttributes()).toMatchObject(
      { type: "radio", name: "direction", value: "c", checked: true }
    )
    pick(built.signals!, "x")
    pick(built.signals!, "y")
    expect(
      built.signals!.choices.map(({ choice }) => choice.state())
    ).toMatchObject([
      { checked: true, type: "checkbox" },
      { checked: true, type: "checkbox" },
    ])
  })

  it("takes a typed answer in place of a choice, and a choice in place of it", () => {
    const { built } = build({}, [
      { name: "approach", values: ["a", "b"], required: true, input: true },
    ])
    const { input, element } = built.approach!.input!
    element.value = "My own"
    input.input(event(element))
    draw(element, input.attributes())
    expect(input.attributes()).toMatchObject({
      name: "approach",
      form: undefined,
      "data-filled": "",
    })
    expect(built.approach!.item.state().status).toBe("answered")
    pick(built.approach!, "a")
    expect(input.attributes()).toMatchObject({ name: undefined, form: "" })
    expect(built.approach!.choices[0]!.choice.inputAttributes()).toMatchObject({
      required: false,
    })
  })

  it("skips an optional item: its answers leave the form, and a last item submits", async () => {
    const { questionnaire, built, form } = build(
      { items: definitions, defaultItem: "signals" },
      three
    )
    pick(built.signals!, "x")
    questionnaire.press("skip")
    expect(built.signals!.item.state().status).toBe("skipped")
    expect(built.signals!.choices[0]!.choice.inputAttributes()).toMatchObject({
      checked: false,
      name: undefined,
    })
    expect(questionnaire.state().current).toBe(3)
    expect(questionnaire.navigation("skip").visible).toBe(false)

    const optional = build({ items: [{ name: "notes" }] }, [
      { name: "notes", values: ["a"] },
    ])
    optional.questionnaire.press("skip")
    await settle()
    expect(optional.form.requestSubmit).toHaveBeenCalledOnce()
    expect(form.requestSubmit).not.toHaveBeenCalled()
  })

  it("tells the caller of each status", async () => {
    const onStatusChange = vi.fn()
    const { built } = build({ items: definitions }, three)
    built.direction!.item.setProps({
      name: "direction",
      required: true,
      onStatusChange,
    })
    pick(built.direction!, "a")
    await settle()
    expect(onStatusChange).toHaveBeenCalledWith("answered")
  })
})

describe("the items", () => {
  it("leaves a disabled item out of the steps", () => {
    const items = [
      { name: "runtime", required: true },
      { name: "environment", required: true, disabled: true },
      { name: "approval", required: true },
    ]
    const { questionnaire, built } = build({ items }, [
      { name: "runtime", values: ["local", "cloud"], required: true },
      {
        name: "environment",
        values: ["preview"],
        required: true,
        disabled: true,
      },
      { name: "approval", values: ["writes"], required: true },
    ])
    expect(questionnaire.state().total).toBe(2)
    pick(built.runtime!, "cloud")
    questionnaire.setProps({
      items: items.map((item) => ({ ...item, disabled: false })),
    })
    expect(questionnaire.state().total).toBe(3)
  })

  it("follows the active item the caller holds", async () => {
    const onItemChange = vi.fn()
    const options = { items: definitions, item: "direction", onItemChange }
    const { questionnaire, built } = build(options, three)
    pick(built.direction!, "a")
    questionnaire.press("next")
    expect(onItemChange).toHaveBeenCalledWith("signals")
    expect(questionnaire.state().current).toBe(1)
    questionnaire.setProps({ ...options, item: "signals" })
    expect(questionnaire.state().current).toBe(2)
    await settle()
    expect(built.signals!.element.focused).toBe(1)
  })
})

describe("the keyboard", () => {
  it("picks a choice by its letter, as `items` orders them", () => {
    const { questionnaire, built } = build(
      { items: definitions, shortcuts: "letters" },
      three
    )
    expect(
      built.direction!.choices.map(({ choice }) => choice.state().shortcut)
    ).toEqual(["A", "B", "C"])
    questionnaire.keyDown(event(built.direction!.element, { key: "b" }))
    expect(built.direction!.choices[1]!.choice.state().checked).toBe(true)
    expect(built.direction!.choices[1]!.element.focused).toBe(1)
  })

  it("numbers the choices drawn when no `items` lists them", () => {
    const { built } = build({ shortcuts: "numbers" }, [
      { name: "task", values: ["fix", "docs"], required: true },
    ])
    expect(
      built.task!.choices.map(({ choice }) => choice.state().shortcut)
    ).toEqual(["1", "2"])
  })

  it("confirms with Enter on a chosen answer and submits on the last item", () => {
    const { questionnaire, built, form } = build(
      { items: definitions, defaultItem: "timing" },
      three
    )
    pick(built.timing!, "now")
    questionnaire.keyDown(
      event(built.timing!.choices[0]!.element, { key: "Enter" })
    )
    expect(form.requestSubmit).toHaveBeenCalledOnce()
  })

  it("moves back with ArrowLeft and on with ArrowRight once answered", () => {
    const { questionnaire, built } = build({ items: definitions }, three)
    const right = () =>
      questionnaire.keyDown(
        event(built.direction!.element, { key: "ArrowRight" })
      )
    right()
    expect(questionnaire.state().current).toBe(1)
    pick(built.direction!, "a")
    right()
    expect(questionnaire.state().current).toBe(2)
    questionnaire.keyDown(event(built.signals!.element, { key: "ArrowLeft" }))
    expect(questionnaire.state().current).toBe(1)
  })
})

describe("the form", () => {
  it("submits only once every item is answered, showing the first that is not", () => {
    const { questionnaire, built } = build(
      { items: definitions, defaultItem: "timing" },
      three
    )
    pick(built.timing!, "later")
    const submit = event(built.timing!.element)
    expect(questionnaire.submit(submit)).toBe(false)
    expect(submit.defaultPrevented).toBe(true)
    expect(questionnaire.state().current).toBe(1)
    pick(built.direction!, "a")
    // An optional item is answered or skipped before the form submits.
    expect(questionnaire.submit(event(built.timing!.element))).toBe(false)
    expect(questionnaire.state().current).toBe(2)
    pick(built.signals!, "x")
    expect(questionnaire.submit(event(built.timing!.element))).toBe(true)
  })

  it("resets to the default answers and item", () => {
    const { questionnaire, built } = build(
      { items: definitions, defaultItem: "signals" },
      three.map((each) =>
        each.name === "signals" ? { ...each, defaults: ["y"] } : each
      )
    )
    expect(built.signals!.item.state().status).toBe("answered")
    pick(built.signals!, "x")
    pick(built.signals!, "y")
    questionnaire.press("skip")
    questionnaire.reset(event(built.signals!.element))
    expect(questionnaire.state().current).toBe(2)
    expect(
      built.signals!.choices.map(({ choice }) => choice.state().checked)
    ).toEqual([false, true])
  })
})

describe("its words", () => {
  /** A questionnaire of a required item and an optional one, its words read from `labels`. */
  function twoItems(labels?: () => QuestionnaireLabels) {
    const questionnaire = createQuestionnaire(
      { items: [{ name: "runtime", required: true }, { name: "notes" }] },
      (task) => setTimeout(task),
      labels
    )
    const required = questionnaire.addItem({ name: "runtime", required: true })
    const optional = questionnaire.addItem({ name: "notes" })
    return { questionnaire, required, optional }
  }

  it("writes upstream's English without labels", () => {
    const { questionnaire, required, optional } = twoItems()
    expect(questionnaire.progress()).toMatchObject({
      label: "Question 1 of 2",
      attributes: {
        "aria-label": "Questionnaire progress",
        "aria-valuetext": "Question 1 of 2",
      },
    })
    expect(required.error("e").message).toBe("Choose an answer to continue.")
    expect(optional.error("e").message).toBe(
      "Choose an answer or skip this question."
    )
  })

  it("writes the labels it is given", () => {
    const french = withLabels(LABELS, {
      questionnaire: {
        progressLabel: "Progression du questionnaire",
        progress: (current, total) => `Question ${current} sur ${total}`,
        requiredError: "Choisissez une réponse pour continuer.",
        optionalError: "Choisissez une réponse ou passez cette question.",
      },
    }).questionnaire
    const { questionnaire, required, optional } = twoItems(() => french)
    expect(questionnaire.progress()).toMatchObject({
      label: "Question 1 sur 2",
      attributes: {
        "aria-label": "Progression du questionnaire",
        "aria-valuetext": "Question 1 sur 2",
      },
    })
    expect(required.error("e").message).toBe(
      "Choisissez une réponse pour continuer."
    )
    expect(optional.error("e").message).toBe(
      "Choisissez une réponse ou passez cette question."
    )
  })

  it("reads its labels again each time, so it follows labels that change", () => {
    let labels: QuestionnaireLabels = LABELS.questionnaire
    const { questionnaire, required } = twoItems(() => labels)
    expect(questionnaire.progress().label).toBe("Question 1 of 2")
    labels = withLabels(LABELS, {
      questionnaire: {
        progress: (current, total) => `Frage ${current} von ${total}`,
        requiredError: "Wählen Sie eine Antwort, um fortzufahren.",
      },
    }).questionnaire
    expect(questionnaire.progress().label).toBe("Frage 1 von 2")
    expect(questionnaire.progress().attributes["aria-label"]).toBe(
      "Questionnaire progress"
    )
    expect(required.error("e").message).toBe(
      "Wählen Sie eine Antwort, um fortzufahren."
    )
  })

  it("leaves the progress out while there is no item", () => {
    const questionnaire = createQuestionnaire({}, (task) => setTimeout(task))
    expect(questionnaire.progress()).toMatchObject({
      label: undefined,
      attributes: {
        "aria-label": "Questionnaire progress",
        "aria-valuetext": undefined,
      },
    })
  })
})
