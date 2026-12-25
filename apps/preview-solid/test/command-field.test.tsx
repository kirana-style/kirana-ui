/**
 * A search box of the page's own, on Ark UI: the command's bare input inside the command, a filter
 * of the page's own and the menu's filtering off. The arrows move the highlight from it, Enter
 * opens the page highlighted, and it carries the listbox's attributes.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

/** The highlighted row: the registry's own `data-selected="true"`, or the library's `data-highlighted`. */
const highlighted = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(
    '[data-slot="command-item"]:is([data-selected="true"], [data-focused], [data-highlighted])'
  )

describe.each(["ark"] as const)("%s", (base) => {
  it("command-custom-input: the arrows and Enter work from a search box of its own", async () => {
    const { container, errors } = await mountItem(base, "command-custom-input")
    const field = page.getByPlaceholder("Search the docs...")
    const text = () => highlighted(container)?.textContent?.trim() ?? null

    // The page's own filter: every word, in any order, in a page's title or section.
    await userEvent.fill(field, "system")
    await expect.poll(text).toBe("Theming")
    await userEvent.keyboard("{ArrowDown}")
    await expect.poll(text).toBe("Dark mode")
    // The command's own handler ran too: the field still says what was typed.
    await expect.element(field).toHaveValue("system")

    // The row highlighted and the list it is in. Ark UI's listbox input names no role: it is a text
    // box that controls the list.
    const input = field.element()
    const row = highlighted(container)
    expect(input.getAttribute("role")).toBe(null)
    expect(input.getAttribute("aria-activedescendant")).toBe(row?.id)
    const list = document.getElementById(input.getAttribute("aria-controls")!)
    expect(list?.contains(row ?? null)).toBe(true)

    await userEvent.keyboard("{Enter}")
    await expect.element(page.getByText("Opened Dark mode.")).toBeVisible()
    expect(errors).toEqual([])
  })
})
