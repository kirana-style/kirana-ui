/**
 * The questionnaire's demo answered with the keyboard on every base: a letter picks an answer,
 * Enter moves to the next item, and the form holds each answer under its item's name. A title or a
 * description drawn as a card's is named the questionnaire's part, as React's page names it.
 */
import { describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { BASES, mountItem } from "./page"

/** The active item's title. */
const title = () =>
  document
    .querySelector('fieldset[data-active] [data-slot="questionnaire-title"]')
    ?.textContent?.trim()

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  it("questionnaire-demo is answered with the keyboard", async () => {
    const { container, errors } = await mountItem(base, "questionnaire-demo")
    const form = container.querySelector("form")!
    await expect.poll(title).toBe("What should the agent build next?")
    form.querySelector<HTMLInputElement>("fieldset[data-active] input")!.focus()

    await userEvent.keyboard("a")
    await userEvent.keyboard("{Enter}")
    await expect.poll(title).toBe("What should every progress update include?")

    await userEvent.keyboard("a")
    await userEvent.keyboard("{Enter}")
    await expect.poll(title).toBe("When should work begin?")

    await userEvent.keyboard("a")
    const answers = new FormData(form)
    expect({
      direction: answers.getAll("direction"),
      signals: answers.getAll("signals"),
      timing: answers.getAll("timing"),
    }).toEqual({
      direction: ["tool-calls"],
      signals: ["progress"],
      timing: ["now"],
    })
    expect(errors).toEqual([])
  })

  it("questionnaire-card's titles and descriptions are the questionnaire's", async () => {
    const { container, errors } = await mountItem(base, "questionnaire-card")
    const count = (slot: string) =>
      container.querySelectorAll(`[data-slot="${slot}"]`).length
    expect(count("questionnaire-title")).toBeGreaterThan(0)
    expect(count("questionnaire-description")).toBe(
      count("questionnaire-title")
    )
    expect(count("card-title")).toBe(0)
    expect(count("card-description")).toBe(0)
    expect(errors).toEqual([])
  })
})
