/**
 * A search box of the page's own, on every base: the command's bare input inside the command, a
 * filter of the page's own and the menu's filtering off. The arrows move the highlight from it,
 * Enter opens the page highlighted, and it carries the combobox's attributes its base gives.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

/** The highlighted row: `data-selected="true"`, as cmdk writes it, or the base's `data-highlighted`. */
const highlighted = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(
    '[data-slot="command-item"]:is([data-selected="true"], [data-focused], [data-highlighted])'
  )

describe.each(["ark", "reka", "uisdk", "kirana"] as const)("%s", (base) => {
  it("command-custom-input: the arrows and Enter work from a search box of its own", async () => {
    const { container, errors } = await mountItem(base, "command-custom-input")
    const field = page.getByPlaceholder("Search the docs...")
    const text = () => highlighted(container)?.textContent?.trim() ?? null

    // The page's own filter: every word, in any order, in a page's title or section.
    await userEvent.fill(field, "system")
    await expect.poll(text).toBe("Theming")
    await userEvent.keyboard("{ArrowDown}")
    await expect.poll(text).toBe("Dark mode")

    // The combobox's attributes, as each base gives them: the row highlighted, the list it is in
    // and the role. Reka UI's filter names the row alone; Ark UI's input names the list too, but
    // takes no role.
    const input = field.element()
    const row = highlighted(container)
    expect(input.getAttribute("aria-activedescendant")).toBe(row?.id)
    if (base !== "reka") {
      const list = document.getElementById(input.getAttribute("aria-controls")!)
      expect(list?.contains(row ?? null)).toBe(true)
    }
    if (base !== "reka" && base !== "ark")
      expect(input.getAttribute("role")).toBe("combobox")

    await userEvent.keyboard("{Enter}")
    await expect.element(page.getByText("Opened Dark mode.")).toBeVisible()
    expect(errors).toEqual([])
  })
})
