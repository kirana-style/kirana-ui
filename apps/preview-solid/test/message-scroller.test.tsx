/**
 * The message scroller on Ark UI's base: each message sent is in view once it is added, and with
 * the reader scrolled up, its button shows and goes back to the newest; history loaded above keeps
 * the message read where it was; a virtualized transcript opens at its end, stays there when the
 * font changes, and follows a reply added there. Every page of the scroller's and the chat's
 * mounts and its triggers work, those the example pages' test leaves out (the AI SDK's demos and
 * the pages that are not `-example`) too.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { pressTriggers } from "@workspace/vite-config/browser-page"

import { BASES, mountItem, settle } from "./page"

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  it("message-scroller-anchoring follows what is sent, and its button goes to the end", async () => {
    const { container, errors } = await mountItem(
      base,
      "message-scroller-anchoring"
    )
    // The scroller is drawn with the first message: an empty state stands in its place before.
    const viewport = () =>
      container.querySelector<HTMLElement>(
        '[data-slot="message-scroller-viewport"]'
      )
    const items = () =>
      container.querySelectorAll<HTMLElement>(
        '[data-slot="message-scroller-item"]'
      )
    /** Whether the newest message is within the viewport. */
    const newestInView = () => {
      const newest = items()[items().length - 1]
      const view = viewport()?.getBoundingClientRect()
      if (!newest || !view) return false
      const own = newest.getBoundingClientRect()
      return own.top >= view.top - 1 && own.bottom <= view.bottom + 1
    }
    /** Whether the viewport is scrolled to its end. */
    const atEnd = () => {
      const scroller = viewport()
      return scroller
        ? scroller.scrollTop + scroller.clientHeight >=
            scroller.scrollHeight - 2
        : false
    }

    const send = page.getByRole("button", { name: "Send Message" })
    for (let sent = 1; sent <= 6; sent++) {
      await send.click()
      await expect.poll(() => items().length).toBe(sent)
      await expect.poll(newestInView).toBe(true)
    }

    const scroller = viewport()!
    scroller.scrollTop = 0
    scroller.dispatchEvent(new Event("scroll"))
    await expect.poll(atEnd).toBe(false)
    const button = container.querySelector<HTMLElement>(
      '[data-slot="message-scroller-button"]'
    )!
    // Active as the primitive writes it: present and empty.
    await expect.poll(() => button.getAttribute("data-active")).toBe("")
    await userEvent.click(button)
    await expect.poll(atEnd).toBe(true)
    await expect.poll(newestInView).toBe(true)
    expect(errors).toEqual([])
  })

  it("message-scroller-load-history keeps the message read in its place as older ones load", async () => {
    const { container, errors } = await mountItem(
      base,
      "message-scroller-load-history"
    )
    const viewport = () =>
      container.querySelector<HTMLElement>(
        '[data-slot="message-scroller-viewport"]'
      )
    const items = () =>
      container.querySelectorAll<HTMLElement>(
        '[data-slot="message-scroller-item"]'
      )
    await expect.poll(() => items().length).toBeGreaterThan(0)
    const before = items().length
    // The first message drawn, and where it is in the view.
    const first = items()[0]!
    const topOf = (element: HTMLElement) =>
      element.getBoundingClientRect().top -
      viewport()!.getBoundingClientRect().top
    viewport()!.scrollTop = 0
    viewport()!.dispatchEvent(new Event("scroll"))
    const at = topOf(first)
    await page.getByRole("button", { name: "Load History" }).click()
    await expect.poll(() => items().length).toBeGreaterThan(before)
    await expect.poll(() => Math.abs(topOf(first) - at)).toBeLessThan(2)
    expect(errors).toEqual([])
  })

  it("message-scroller-virtualized opens at its end and follows a reply added there", async () => {
    const { container, errors } = await mountItem(
      base,
      "message-scroller-virtualized"
    )
    const viewport = () =>
      container.querySelector<HTMLElement>(
        '[data-slot="message-scroller-viewport"]'
      )!
    /** Whether the row of this index is drawn and within the viewport. */
    const inView = (index: number) => {
      const row = container.querySelector<HTMLElement>(
        `[data-index="${index}"]`
      )
      if (!row) return false
      const view = viewport().getBoundingClientRect()
      const own = row.getBoundingClientRect()
      return own.top >= view.top - 1 && own.bottom <= view.bottom + 1
    }
    await expect.poll(() => inView(9_999)).toBe(true)
    // Only the rows in view, and a few either side, are drawn.
    expect(container.querySelectorAll("[data-index]").length).toBeLessThan(60)
    await page.getByRole("button", { name: "Add a reply" }).click()
    await expect.poll(() => inView(10_001)).toBe(true)
    expect(errors).toEqual([])
  })

  it("message-scroller-virtualized stays at its end when the font changes, and follows a reply", async () => {
    const { container, errors } = await mountItem(
      base,
      "message-scroller-virtualized"
    )
    const viewport = container.querySelector<HTMLElement>(
      '[data-slot="message-scroller-viewport"]'
    )!
    const fromEnd = () =>
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
    const drawn = (index: number) =>
      viewport.querySelector(`[data-index="${index}"]`)?.textContent ?? ""
    await expect.poll(() => drawn(9_999)).not.toBe("")
    await settle()
    await expect.poll(fromEnd).toBeLessThan(2)

    // Another font, as a web font arriving late brings: every row drawn is measured again, and the
    // header takes a second line, so the viewport is shorter than it was.
    const height = viewport.clientHeight
    container.style.fontFamily = "monospace"
    await expect.poll(() => viewport.clientHeight).toBeLessThan(height)
    await settle()
    await expect.poll(fromEnd).toBeLessThan(2)

    await page.getByRole("button", { name: "Add a reply" }).click()
    await expect.poll(() => drawn(10_001)).not.toBe("")
    await expect.poll(fromEnd).toBeLessThan(2)
    expect(errors).toEqual([])
  })

  const pages = Object.keys(BASES[base]).filter(
    (item) =>
      (item.startsWith("message-scroller-") || item.startsWith("chat-demo")) &&
      !item.endsWith("-example") &&
      !item.endsWith("-tanstack-ai")
  )
  it.each(pages)("%s renders and every trigger works", async (item) => {
    const { container, errors } = await mountItem(base, item)
    expect(errors, "on mount").toEqual([])
    await pressTriggers(container, {
      page,
      userEvent,
      settle,
      check: (label) => expect(errors, label).toEqual([]),
    })
  })
})
