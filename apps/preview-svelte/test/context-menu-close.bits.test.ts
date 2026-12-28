/**
 * Where Bits UI's context menu opens and what has the focus once it closes, as Base UI's. The
 * press that opens it lands on a region, not a control, so the region takes no focus, neither from
 * the press nor when the menu closes; a control that had the focus as the menu opened, as from the
 * keyboard's menu key, gets it back. The menu opens at the pointer, `alignOffset` below it, and its
 * submenu the same distance below its row, both 5px from the viewport's edges at least.
 */
import { flushSync, mount, unmount } from "svelte"
import { describe, expect, it, onTestFinished } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { waitForStyles } from "@kirana-style/vite/client"
import { watchPage } from "@workspace/vite-config/browser-page"

import ContextMenuCloseFocus from "./ContextMenuCloseFocus.svelte"
import { mountItem, settle } from "./page"

/** The part `slot` on the page. */
const part = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)

/** Bits' positioner around the part `slot`, which the popup's own motion does not scale or move. */
const placed = (slot: string) =>
  part(slot)
    ?.closest("[data-bits-floating-content-wrapper]")
    ?.getBoundingClientRect()

const isOpen = () =>
  part("context-menu-content")?.getAttribute("data-state") === "open"

/** The fixture on the page, unmounted when the test ends. */
async function mountMenu(onCloseAutoFocus?: (event: Event) => void) {
  await waitForStyles()
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const app = mount(ContextMenuCloseFocus, {
    target: container,
    props: { onCloseAutoFocus },
  })
  flushSync()
  onTestFinished(async () => {
    await unmount(app)
    container.remove()
    watch.stop()
  })
  await settle()
  const control = (id: string) =>
    container.querySelector<HTMLElement>(`[data-testid="${id}"]`)!
  return { control, errors: watch.errors }
}

/** The menu opened by the right button's press on the region's text, and the focus in it. */
async function pressRegion() {
  await userEvent.click(part("context-menu-trigger")!.querySelector("p")!, {
    button: "right",
  })
  await expect.poll(isOpen).toBe(true)
  await expect
    .poll(() => part("context-menu-content")!.contains(document.activeElement))
    .toBe(true)
}

/** The menu opened with no press, as the keyboard's menu key does, so the focus has not moved. */
async function openWithoutPress() {
  const { left, top } = part("context-menu-trigger")!.getBoundingClientRect()
  part("context-menu-trigger")!.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: left + 4,
      clientY: top + 4,
    })
  )
  await expect.poll(isOpen).toBe(true)
  await expect
    .poll(() => part("context-menu-content")!.contains(document.activeElement))
    .toBe(true)
}

/** The three ways out of the menu. */
const CLOSINGS = [
  { by: "Escape", close: () => userEvent.keyboard("{Escape}") },
  {
    by: "an item",
    close: () => userEvent.click(part("context-menu-item")!),
  },
  {
    by: "a press outside",
    close: () =>
      userEvent.click(document.documentElement, {
        position: { x: window.innerWidth - 8, y: window.innerHeight - 8 },
      }),
  },
]

/** Closes the menu and waits for it to leave the page, which is after the focus has moved. */
async function closeBy(close: () => Promise<void>) {
  await close()
  await expect.poll(() => part("context-menu-content")).toBeNull()
  await settle()
}

describe("bits", () => {
  it.each(CLOSINGS)(
    "closed by $by, the region that opened the menu has no focus",
    async ({ close }) => {
      const { errors } = await mountMenu()
      await pressRegion()
      await closeBy(close)
      expect(document.activeElement).toBe(document.body)
      expect(errors).toEqual([])
    }
  )

  it.each(CLOSINGS)(
    "closed by $by, a control focused as the menu opened has the focus again",
    async ({ close }) => {
      const { control, errors } = await mountMenu()
      for (const id of ["inside", "elsewhere"]) {
        control(id).focus()
        await openWithoutPress()
        await closeBy(close)
        expect(document.activeElement).toBe(control(id))
      }
      expect(errors).toEqual([])
    }
  )

  it("the content's own onCloseAutoFocus decides where the focus goes", async () => {
    const { control, errors } = await mountMenu((event) => {
      event.preventDefault()
      control("elsewhere").focus()
    })
    await pressRegion()
    await closeBy(() => userEvent.keyboard("{Escape}"))
    expect(document.activeElement).toBe(control("elsewhere"))
    expect(errors).toEqual([])
  })

  it("opens 4px below the pointer, and its submenu 4px below its row", async () => {
    const { container, errors } = await mountItem(
      "bits",
      "context-menu-submenu"
    )
    // The region over the whole page, so the press can land anywhere.
    const trigger = container.querySelector<HTMLElement>(
      '[data-slot="context-menu-trigger"]'
    )!
    trigger.style.cssText =
      "position: fixed; inset: 0; width: auto; max-width: none; aspect-ratio: auto"
    let point = { x: 0, y: 0 }
    trigger.addEventListener("contextmenu", (event) => {
      point = { x: event.clientX, y: event.clientY }
    })
    const press = async (x: number, y: number) => {
      await userEvent.click(trigger, { button: "right", position: { x, y } })
      await expect.poll(isOpen).toBe(true)
    }

    await press(40, 40)
    await expect
      .poll(() => placed("context-menu-content")?.top)
      .toBeCloseTo(point.y + 4, 0)
    expect(placed("context-menu-content")!.left).toBeCloseTo(point.x, 0)

    const row = part("context-menu-sub-trigger")!
    row.focus()
    await userEvent.keyboard("{ArrowRight}")
    await expect
      .poll(() => placed("context-menu-sub-content")?.top)
      .toBeCloseTo(row.getBoundingClientRect().top + 4, 0)
    await userEvent.keyboard("{Escape}")
    await closeBy(() => userEvent.keyboard("{Escape}"))

    // At the bottom edge the menu keeps its distance from the edge, not from the pointer.
    await press(40, window.innerHeight - 10)
    await expect
      .poll(() => placed("context-menu-content")?.bottom)
      .toBeCloseTo(window.innerHeight - 5, 0)
    expect(errors).toEqual([])
  })
})
