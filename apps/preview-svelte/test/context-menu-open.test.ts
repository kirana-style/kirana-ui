/**
 * A context menu opened with the right button stays open, with the focus in it, as Base UI's does.
 * Where the menu opens on the button's press (Linux and macOS), it opens at the pointer, and the
 * button's release, which comes as it opens, chooses no item; a press and release on an item still
 * chooses it, and the menu closes. The example pages' test presses each trigger with the primary
 * button and would not see a menu that closes as it opens.
 */
import { describe, expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

/** The bases whose context menu is checked here: Ark UI's and Bits UI's. */
const BASES = ["ark", "bits"] as const

/** The slot of the menu the focus is in. */
function within() {
  return document.activeElement
    ?.closest<HTMLElement>('[role="menu"]')
    ?.getAttribute("data-slot")
}

/** The context menu, while it is open. */
const opened = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="context-menu-content"][data-state="open"]'
  )

describe.each(BASES)("%s", (base) => {
  it("context-menu-submenu: a right-click opens the menu and leaves it open", async () => {
    const { container, errors } = await mountItem(base, "context-menu-submenu")
    await userEvent.click(
      container.querySelector('[data-slot="context-menu-trigger"]')!,
      { button: "right" }
    )
    await expect.poll(within).toBe("context-menu-content")
    expect(opened()).not.toBeNull()

    const copy = [
      ...opened()!.querySelectorAll<HTMLElement>(
        '[data-slot="context-menu-item"]'
      ),
    ].find((item) => item.textContent?.trim().startsWith("Copy"))!
    await userEvent.click(copy)
    await expect.poll(opened).toBeNull()
    expect(errors).toEqual([])
  })
})
