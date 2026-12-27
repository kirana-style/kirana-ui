/**
 * Escape in a submenu closes that submenu alone and gives the focus to the row that opened it, as
 * Base UI's does, on Bits UI's dropdown menu, context menu and menubar, one submenu deep and two:
 * each Escape closes the innermost menu open, and the last one the menu itself. Bits UI's submenu
 * passes Escape to the menu around it unless told otherwise, which closes the whole menu.
 */
import { flushSync, mount, unmount } from "svelte"
import type { Component } from "svelte"
import { describe, expect, it, onTestFinished } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { waitForStyles } from "@kirana-style/vite/client"
import { watchPage } from "@workspace/vite-config/browser-page"

import Host from "./Host.svelte"
import NestedSubmenus from "./NestedSubmenus.svelte"
import { mountItem, settle } from "./page"

/** The focused element's slot and text. */
function focused() {
  const element = document.activeElement as HTMLElement | null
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

/** The slots `opened` reads while `menu` and `depth` of its submenus are open. */
function openTo(menu: string, depth: number) {
  return [
    `${menu}-content`,
    ...Array.from({ length: depth }, () => `${menu}-sub-content`),
  ].sort((a, b) => a.localeCompare(b))
}

/** Presses the down arrow until the row `slot: text` has the focus. */
async function highlight(row: string) {
  for (let step = 0; step < 8 && focused() !== row; step += 1)
    await userEvent.keyboard("{ArrowDown}")
  expect(focused()).toBe(row)
}

/** The fixture with a submenu inside a submenu on the page, unmounted when the test ends. */
async function mountNested() {
  await waitForStyles()
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const app = mount(Host, {
    target: container,
    props: { item: NestedSubmenus as Component },
  })
  flushSync()
  onTestFinished(async () => {
    await unmount(app)
    container.remove()
    watch.stop()
  })
  await settle()
  await settle()
  return { container, errors: watch.errors }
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
 * Opens the context menu at the pointer. Its trigger is a region, not a control, so the check
 * after the last Escape asks only that the menu closed.
 */
async function openContextMenu(container: HTMLElement) {
  await userEvent.click(
    container.querySelector('[data-slot="context-menu-trigger"]')!,
    { button: "right" }
  )
  return undefined
}

/** Opens File's menu from its trigger, which takes the focus back when it closes. */
async function openFile(container: HTMLElement) {
  const trigger = [
    ...container.querySelectorAll<HTMLElement>('[data-slot="menubar-trigger"]'),
  ].find((element) => element.textContent?.trim() === "File")!
  trigger.focus()
  await userEvent.keyboard("{ArrowDown}")
  return trigger
}

const item = (name: string) => () => mountItem("bits", name)

/**
 * Each menu, one submenu deep and two: what mounts it, how it opens, and each submenu in turn,
 * the row that opens it and its first row.
 */
const MENUS = [
  {
    name: "dropdown-menu-submenu, one submenu deep",
    menu: "dropdown-menu",
    mount: item("dropdown-menu-submenu"),
    open: openDropdown,
    path: [{ row: "Invite users", first: "Email" }],
  },
  {
    name: "dropdown-menu-submenu, two submenus deep",
    menu: "dropdown-menu",
    mount: item("dropdown-menu-submenu"),
    open: openDropdown,
    path: [
      { row: "Invite users", first: "Email" },
      { row: "More options", first: "Calendly" },
    ],
  },
  {
    name: "context-menu-submenu, one submenu deep",
    menu: "context-menu",
    mount: item("context-menu-submenu"),
    open: openContextMenu,
    path: [{ row: "More Tools", first: "Save Page..." }],
  },
  {
    name: "a context menu two submenus deep",
    menu: "context-menu",
    mount: mountNested,
    open: openContextMenu,
    path: [
      { row: "More Tools", first: "Save Page..." },
      { row: "Developer", first: "Inspect" },
    ],
  },
  {
    name: "menubar-submenu, one submenu deep",
    menu: "menubar",
    mount: item("menubar-submenu"),
    open: openFile,
    path: [{ row: "Share", first: "Email link" }],
  },
  {
    name: "a menubar two submenus deep",
    menu: "menubar",
    mount: mountNested,
    open: openFile,
    path: [
      { row: "Share", first: "Email link" },
      { row: "More", first: "Slack" },
    ],
  },
]

describe("bits", () => {
  it.each(MENUS)(
    "$name: Escape closes the innermost submenu alone, its row taking the focus",
    async ({ menu, mount: show, open, path }) => {
      const { container, errors } = await show()
      const trigger = await open(container)
      await expect.poll(within).toBe(`${menu}-content`)
      for (const { row, first } of path) {
        await highlight(`${menu}-sub-trigger: ${row}`)
        await userEvent.keyboard("{ArrowRight}")
        await expect.poll(focused).toBe(`${menu}-item: ${first}`)
      }

      for (let depth = path.length - 1; depth >= 0; depth -= 1) {
        await userEvent.keyboard("{Escape}")
        // A closed submenu stays on the page while its exit animation runs, as long as the
        // engine takes to run it, so the check asks which menus are open, not which are gone.
        await expect.poll(opened).toEqual(openTo(menu, depth))
        expect(focused()).toBe(`${menu}-sub-trigger: ${path[depth]!.row}`)
      }

      // The next Escape closes the menu, and the focus goes back to its trigger.
      await userEvent.keyboard("{Escape}")
      await expect.poll(opened).toEqual([])
      if (trigger) await expect.poll(() => document.activeElement).toBe(trigger)
      expect(errors).toEqual([])
    }
  )
})
