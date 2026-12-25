/**
 * An accordion's open item closes again when its trigger is pressed, on every base, as Base UI's
 * does. Ark UI's closes one only when told it may (`collapsible`).
 */
import { describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

const BASES = ["ark", "reka", "uisdk", "kirana"] as const

/** Each item's trigger, by its text, with whether it is open. */
function triggers(container: HTMLElement) {
  return [
    ...container.querySelectorAll<HTMLElement>(
      '[data-slot="accordion-trigger"]'
    ),
  ].map((trigger) => `${trigger.textContent?.trim()}: ${trigger.ariaExpanded}`)
}

describe.each(BASES)("%s", (base) => {
  it("closes its open item when that item is pressed", async () => {
    const { container, errors } = await mountItem(base, "accordion-demo")
    const open = () =>
      container.querySelector<HTMLElement>(
        '[data-slot="accordion-trigger"][aria-expanded="true"]'
      )
    await expect.poll(open).not.toBeNull()
    const trigger = open()!
    const before = triggers(container)
    await userEvent.click(trigger)
    await expect.poll(open).toBeNull()
    await userEvent.click(trigger)
    await expect.poll(() => triggers(container)).toEqual(before)
    expect(errors).toEqual([])
  })
})
