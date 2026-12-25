/**
 * The menubar works as Base UI's on every base that has one: the arrow keys move along the bar,
 * open a menu and its submenu and move to the next menu while one is open, and a checkbox or radio
 * item is chosen with its menu left open, and a menu opened low on a page leaves the page where it
 * is. The example pages' test presses each trigger once and would not see a bar whose keys stay
 * inside one menu, nor a page that scrolls to its top.
 */
import { describe, expect, it, onTestFinished } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem, settle } from "./page"

/** Svelte's bases, each with a menubar. */
const BASES = ["ark", "bits", "uisdk", "kirana"] as const

/** The bar's triggers, by their text. */
function trigger(container: HTMLElement, text: string) {
  const found = [
    ...container.querySelectorAll<HTMLElement>('[data-slot="menubar-trigger"]'),
  ].find((element) => element.textContent?.trim() === text)
  if (!found) throw new Error(`no trigger "${text}"`)
  return found
}

/** The text of the triggers whose menu is open. */
function expanded() {
  return [
    ...document.querySelectorAll<HTMLElement>('[data-slot="menubar-trigger"]'),
  ]
    .filter((element) => element.getAttribute("aria-expanded") === "true")
    .map((element) => element.textContent?.trim())
}

/**
 * The focused element's slot and text: a menu whose rows are highlighted while it keeps the focus
 * (`aria-activedescendant`, as Ark UI's) stands for its highlighted row.
 */
function focused() {
  let element = document.activeElement as HTMLElement | null
  const highlighted = element?.getAttribute("aria-activedescendant")
  if (highlighted) element = document.getElementById(highlighted)
  return `${element?.dataset.slot}: ${element?.textContent?.trim()}`
}

/** The rows of `slot` in the open menu, each with whether it is checked. */
function rows(slot: string) {
  return [
    ...document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"]`),
  ].map((row) => `${row.textContent?.trim()}: ${row.ariaChecked}`)
}

/**
 * The submenu that is still open, if any. A closed one stays on the page while its exit animation
 * runs, as long as the engine takes to run it, so the test asks whether it is closed, not gone.
 */
const openSubmenu = () =>
  document.querySelector(
    '[data-slot="menubar-sub-content"]:not([data-state="closed"], [data-closed], [data-ending-style], [hidden])'
  )

describe.each(BASES)("%s", (base) => {
  it("moves along the bar, into a submenu and to the next menu", async () => {
    const { container, errors } = await mountItem(base, "menubar-submenu")
    trigger(container, "File").focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect.poll(focused).toBe("menubar-trigger: Edit")
    await userEvent.keyboard("{ArrowLeft}")
    await expect.poll(focused).toBe("menubar-trigger: File")

    await userEvent.keyboard("{ArrowDown}")
    await expect.poll(expanded).toEqual(["File"])
    await expect.poll(focused).toBe("menubar-sub-trigger: Share")
    await userEvent.keyboard("{ArrowRight}")
    await expect.poll(focused).toBe("menubar-item: Email link")
    expect(expanded()).toEqual(["File"])
    await userEvent.keyboard("{ArrowLeft}")
    await expect.poll(focused).toBe("menubar-sub-trigger: Share")
    await expect.poll(openSubmenu).toBeNull()

    await userEvent.keyboard("{ArrowDown}")
    await expect.poll(focused).toMatch(/^menubar-item: Print/)
    await userEvent.keyboard("{ArrowRight}")
    await expect.poll(expanded).toEqual(["Edit"])
    await userEvent.keyboard("{Escape}")
    await expect.poll(expanded).toEqual([])
    expect(errors).toEqual([])
  })

  it("opens a menu low on the page without scrolling it", async () => {
    const { container, errors } = await mountItem(base, "menubar-demo")
    // Room above the bar, so it sits low on a page that scrolls.
    const room = document.createElement("div")
    room.style.height = `${innerHeight * 2}px`
    container.before(room)
    onTestFinished(() => room.remove())
    const file = trigger(container, "File")
    file.scrollIntoView({ block: "center" })
    const before = scrollY
    expect(before).toBeGreaterThan(0)
    await userEvent.click(file)
    await expect.poll(expanded).toEqual(["File"])
    await settle()
    await settle()
    expect(scrollY).toBe(before)
    expect(errors).toEqual([])
  })

  it("checks a checkbox item and leaves its menu open", async () => {
    const { container, errors } = await mountItem(base, "menubar-checkbox")
    await userEvent.click(trigger(container, "View"))
    await expect
      .poll(() => rows("menubar-checkbox-item"))
      .toEqual([
        "Always Show Bookmarks Bar: false",
        "Always Show Full URLs: true",
      ])
    await userEvent.click(
      document.querySelector('[data-slot="menubar-checkbox-item"]')!
    )
    await expect
      .poll(() => rows("menubar-checkbox-item"))
      .toEqual([
        "Always Show Bookmarks Bar: true",
        "Always Show Full URLs: true",
      ])
    expect(expanded()).toEqual(["View"])
    expect(errors).toEqual([])
  })

  it("chooses a radio item and leaves its menu open", async () => {
    const { container, errors } = await mountItem(base, "menubar-radio")
    await userEvent.click(trigger(container, "Profiles"))
    await expect
      .poll(() => rows("menubar-radio-item"))
      .toEqual(["Andy: false", "Benoit: true", "Luis: false"])
    await userEvent.click(
      document.querySelector('[data-slot="menubar-radio-item"]')!
    )
    await expect
      .poll(() => rows("menubar-radio-item"))
      .toEqual(["Andy: true", "Benoit: false", "Luis: false"])
    expect(expanded()).toEqual(["Profiles"])
    expect(errors).toEqual([])
  })
})
