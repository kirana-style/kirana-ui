/**
 * A submenu opened from the keyboard takes the focus in the task that opens it, and gives it back
 * to the menu around it in the task that closes it, so the next key reaches the menu that shows it
 * however late the page's next frame comes. Ark UI's menu moves the focus on that frame, which an
 * engine can run late (CI's WebKit, by over a second), and the parts here move it at once. Escape
 * in a submenu closes that submenu alone and gives its row the focus, as Base UI's does, where
 * Ark UI's closes the whole menu. The page's frames are held back while the keys are pressed, so
 * what each check sees was done without one, whatever the engine's frame rate. A submenu the
 * pointer opens by resting on its row leaves the focus on that row, as Base UI's does, where
 * Ark UI's menu moves it into the submenu on the next frame: the arrow keys then move along the
 * menu around it, closing the submenu, and the right arrow, or the pointer on one of its rows,
 * takes the focus into it.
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

/** Rests the pointer on the row of `menu` that opens the submenu `text`. */
async function hoverRow(menu: string, text: string) {
  const row = [
    ...document.querySelectorAll<HTMLElement>(
      `[data-slot="${menu}-sub-trigger"]`
    ),
  ].find((element) => element.textContent?.trim() === text)
  if (!row) throw new Error(`no row "${text}"`)
  await userEvent.hover(row)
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

/**
 * Each menu with a submenu: its example, the submenu's row, its first row, the row the down arrow
 * moves to from the submenu's, and how it opens.
 */
const MENUS = [
  {
    item: "dropdown-menu-submenu",
    menu: "dropdown-menu",
    row: "Invite users",
    first: "Email",
    next: /^dropdown-menu-item: New Team/,
    open: openDropdown,
  },
  {
    item: "context-menu-submenu",
    menu: "context-menu",
    row: "More Tools",
    first: "Save Page...",
    next: /^context-menu-item: Copy/,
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
    next: /^menubar-item: Print/,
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

  it.each(MENUS)(
    "$item: the pointer opens a submenu and leaves the focus on its row",
    async ({ item, menu, row, first, open }) => {
      const { container, errors } = await mountItem(base, item)
      await open(container)
      await expect.poll(within).toBe(`${menu}-content`)
      await hoverRow(menu, row)
      await expect
        .poll(opened)
        .toEqual([`${menu}-content`, `${menu}-sub-content`])
      // Ark's menu moves the focus on the frame after a submenu opens: two have run by now.
      await settle()
      expect(within()).toBe(`${menu}-content`)
      expect(focused()).toBe(`${menu}-sub-trigger: ${row}`)

      // The pointer on one of its rows takes the focus into it.
      await userEvent.hover(
        [
          ...document.querySelectorAll<HTMLElement>(
            `[data-slot="${menu}-sub-content"] [data-slot="${menu}-item"]`
          ),
        ].find((element) => element.textContent?.trim() === first)!
      )
      await expect.poll(focused).toBe(`${menu}-item: ${first}`)
      expect(within()).toBe(`${menu}-sub-content`)
      expect(errors).toEqual([])
    }
  )

  it.each(MENUS)(
    "$item: the right arrow enters a submenu the pointer opened, and Escape closes it alone",
    async ({ item, menu, row, first, open }) => {
      const { container, errors } = await mountItem(base, item)
      await open(container)
      await expect.poll(within).toBe(`${menu}-content`)
      await hoverRow(menu, row)
      await expect
        .poll(opened)
        .toEqual([`${menu}-content`, `${menu}-sub-content`])
      await settle()

      await userEvent.keyboard("{ArrowRight}")
      await expect.poll(focused).toBe(`${menu}-item: ${first}`)
      expect(within()).toBe(`${menu}-sub-content`)
      await userEvent.keyboard("{Escape}")
      await expect.poll(opened).toEqual([`${menu}-content`])
      expect(focused()).toBe(`${menu}-sub-trigger: ${row}`)
      expect(errors).toEqual([])
    }
  )

  it.each(MENUS)(
    "$item: the down arrow moves off a row whose submenu the pointer opened, and closes it",
    async ({ item, menu, row, next, open }) => {
      const { container, errors } = await mountItem(base, item)
      await open(container)
      await expect.poll(within).toBe(`${menu}-content`)
      await hoverRow(menu, row)
      await expect
        .poll(opened)
        .toEqual([`${menu}-content`, `${menu}-sub-content`])
      await settle()

      await userEvent.keyboard("{ArrowDown}")
      await expect.poll(opened).toEqual([`${menu}-content`])
      expect(within()).toBe(`${menu}-content`)
      expect(focused()).toMatch(next)
      expect(errors).toEqual([])
    }
  )

  it("context-menu-submenu: the submenu's row is plain while the focus is in the submenu", async () => {
    const { container, errors } = await mountItem(base, "context-menu-submenu")
    await userEvent.click(
      container.querySelector('[data-slot="context-menu-trigger"]')!,
      { button: "right" }
    )
    await expect.poll(within).toBe("context-menu-content")
    const row = document.querySelector<HTMLElement>(
      '[data-slot="context-menu-sub-trigger"]'
    )!
    /** Whether the row is drawn as any other row, not as the highlighted one. */
    const plain = () => {
      const other = document.querySelector<HTMLElement>(
        '[data-slot="context-menu-item"]:not([data-highlighted])'
      )!
      const [mine, its] = [getComputedStyle(row), getComputedStyle(other)]
      return (
        mine.backgroundColor === its.backgroundColor && mine.color === its.color
      )
    }
    expect(plain()).toBe(true)

    // From the keyboard: highlighted, plain once the focus has gone in, highlighted again.
    await highlight("context-menu-sub-trigger: More Tools")
    expect(plain()).toBe(false)
    await userEvent.keyboard("{ArrowRight}")
    await expect.poll(within).toBe("context-menu-sub-content")
    await expect.poll(plain).toBe(true)
    await userEvent.keyboard("{ArrowLeft}")
    await expect.poll(within).toBe("context-menu-content")
    await expect.poll(plain).toBe(false)

    // And from the pointer: on the row, then on a row of the submenu and back.
    await hoverRow("context-menu", "More Tools")
    await expect
      .poll(opened)
      .toEqual(["context-menu-content", "context-menu-sub-content"])
    expect(plain()).toBe(false)
    await userEvent.hover(
      document.querySelector(
        '[data-slot="context-menu-sub-content"] [data-slot="context-menu-item"]'
      )!
    )
    await expect.poll(within).toBe("context-menu-sub-content")
    await expect.poll(plain).toBe(true)
    // Back on the row, it is highlighted again.
    await userEvent.hover(row)
    await expect.poll(plain).toBe(false)
    expect(errors).toEqual([])
  })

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
