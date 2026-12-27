/**
 * A submenu opened from the keyboard takes the focus in the task that opens it, and gives it back
 * to the menu around it in the task that closes it, so the next key reaches the menu that shows it
 * however late the page's next frame comes. Ark UI's menu moves the focus on that frame, which an
 * engine can run late (CI's WebKit, by over a second), and the parts here move it at once. Escape
 * in a submenu closes that submenu alone and gives its row the focus, as Base UI's does, where
 * Ark UI's closes the whole menu. The page's frames are held back while the keys are pressed, so
 * what each check sees was done without one, whatever the engine's frame rate.
 */
import { describe, expect, it, onTestFinished } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem, settle } from "./page"

/** The bases whose menus are Ark UI's. */
const BASES = ["ark"] as const

/**
 * Holds the page's animation frames back until the returned function lets them run, or the test
 * ends: what the page does meanwhile, it does without a frame.
 */
function holdFrames() {
  const request = window.requestAnimationFrame
  const cancel = window.cancelAnimationFrame
  const held = new Map<number, FrameRequestCallback>()
  let last = 0
  // Below zero, so a frame asked for before the hold is never taken for one held.
  window.requestAnimationFrame = (callback) => {
    last -= 1
    held.set(last, callback)
    return last
  }
  window.cancelAnimationFrame = (id) => {
    if (!held.delete(id)) cancel.call(window, id)
  }
  let released = false
  const release = () => {
    if (released) return
    released = true
    window.requestAnimationFrame = request
    window.cancelAnimationFrame = cancel
    for (const callback of held.values()) request.call(window, callback)
  }
  onTestFinished(release)
  return release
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

/** The slot of the menu the focus is in. */
function within() {
  return document.activeElement
    ?.closest<HTMLElement>('[role="menu"]')
    ?.getAttribute("data-slot")
}

/** The slots of the menus open, sorted. */
function opened() {
  return [
    ...document.querySelectorAll<HTMLElement>(
      '[role="menu"][data-state="open"]'
    ),
  ]
    .map((element) => element.dataset.slot ?? "")
    .sort((a, b) => a.localeCompare(b))
}

/** Presses the down arrow until the row `slot: text` is highlighted. */
async function highlight(row: string) {
  for (let step = 0; step < 8 && focused() !== row; step += 1)
    await userEvent.keyboard("{ArrowDown}")
  expect(focused()).toBe(row)
}

/** Opens the dropdown menu from its trigger, which takes the focus back when it closes. */
async function openDropdown(container: HTMLElement) {
  const trigger = container.querySelector<HTMLElement>(
    '[aria-haspopup="menu"]'
  )!
  trigger.focus()
  await userEvent.keyboard("{ArrowDown}")
  return trigger
}

/** Each menu with a submenu: its example, the submenu's row, its first row, and how it opens. */
const MENUS = [
  {
    item: "dropdown-menu-submenu",
    menu: "dropdown-menu",
    row: "Invite users",
    first: "Email",
    open: openDropdown,
  },
  {
    item: "context-menu-submenu",
    menu: "context-menu",
    row: "More Tools",
    first: "Save Page...",
    /**
     * Opens the menu at the pointer. Ark UI gives the focus back from a context menu on the next
     * frame, to what had it before, so the check after Escape asks only that it closed.
     */
    async open(container: HTMLElement) {
      await userEvent.click(
        container.querySelector('[data-slot="context-menu-trigger"]')!,
        { button: "right" }
      )
      return undefined
    },
  },
  {
    item: "menubar-submenu",
    menu: "menubar",
    row: "Share",
    first: "Email link",
    /** Opens File's menu from its trigger, which takes the focus back when it closes. */
    async open(container: HTMLElement) {
      const trigger = [
        ...container.querySelectorAll<HTMLElement>(
          '[data-slot="menubar-trigger"]'
        ),
      ].find((element) => element.textContent?.trim() === "File")!
      trigger.focus()
      await userEvent.keyboard("{ArrowDown}")
      return trigger
    },
  },
]

describe.each(BASES)("%s", (base) => {
  it.each(MENUS)(
    "$item: the focus goes into a submenu and out of it without a frame",
    async ({ item, menu, row, first, open }) => {
      const { container, errors } = await mountItem(base, item)
      await open(container)
      await expect.poll(within).toBe(`${menu}-content`)
      await highlight(`${menu}-sub-trigger: ${row}`)
      // Ark's menu focuses itself on the frame after each arrow key, and a submenu on the frame
      // after it opens: a late frame runs both, in that order. That frame comes before the hold,
      // so the menu's does not run alone while the submenu's is held.
      await settle()

      const release = holdFrames()
      await userEvent.keyboard("{ArrowRight}")
      expect(within()).toBe(`${menu}-sub-content`)
      expect(focused()).toBe(`${menu}-item: ${first}`)
      await userEvent.keyboard("{ArrowLeft}")
      expect(within()).toBe(`${menu}-content`)
      expect(focused()).toBe(`${menu}-sub-trigger: ${row}`)
      release()
      expect(errors).toEqual([])
    }
  )

  it.each(MENUS)(
    "$item: Escape closes the submenu alone, then the menu",
    async ({ item, menu, row, first, open }) => {
      const { container, errors } = await mountItem(base, item)
      const trigger = await open(container)
      await expect.poll(within).toBe(`${menu}-content`)
      await highlight(`${menu}-sub-trigger: ${row}`)
      await userEvent.keyboard("{ArrowRight}")
      await expect.poll(focused).toBe(`${menu}-item: ${first}`)
      await settle()

      const release = holdFrames()
      await userEvent.keyboard("{Escape}")
      expect(opened()).toEqual([`${menu}-content`])
      expect(focused()).toBe(`${menu}-sub-trigger: ${row}`)
      // The next Escape closes the menu, and the focus goes back to its trigger.
      await userEvent.keyboard("{Escape}")
      expect(opened()).toEqual([])
      if (trigger) expect(document.activeElement).toBe(trigger)
      release()
      expect(errors).toEqual([])
    }
  )

  it("dropdown-menu-submenu: Escape closes the innermost submenu alone", async () => {
    const { container, errors } = await mountItem(base, "dropdown-menu-submenu")
    await openDropdown(container)
    await expect.poll(within).toBe("dropdown-menu-content")
    await highlight("dropdown-menu-sub-trigger: Invite users")
    await userEvent.keyboard("{ArrowRight}")
    await expect.poll(focused).toBe("dropdown-menu-item: Email")
    await highlight("dropdown-menu-sub-trigger: More options")
    await userEvent.keyboard("{ArrowRight}")
    await expect.poll(focused).toBe("dropdown-menu-item: Calendly")
    await settle()

    const release = holdFrames()
    await userEvent.keyboard("{Escape}")
    expect(opened()).toEqual([
      "dropdown-menu-content",
      "dropdown-menu-sub-content",
    ])
    expect(focused()).toBe("dropdown-menu-sub-trigger: More options")
    release()
    expect(errors).toEqual([])
  })
})
