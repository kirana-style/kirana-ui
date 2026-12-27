/**
 * The message scroller on every base: each message sent is in view once it is added, and with the
 * reader scrolled up, its button shows and goes back to the newest; and its content's `aria-busy`
 * is written as ARIA reads it.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import * as kiranaScroller from "@workspace/registry/bases/solid-kirana/ui/message-scroller.tsx"
import * as uisdkScroller from "@workspace/registry/bases/solid-uisdk/ui/message-scroller.tsx"

import { BASES, mountItem, mountView } from "./page"

const SCROLLERS = { uisdk: uisdkScroller, kirana: kiranaScroller }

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
    // Active as React writes it (`"true"`) or as the primitive does (present and empty).
    await expect
      .poll(() =>
        ["", "true"].includes(button.getAttribute("data-active") ?? "x")
      )
      .toBe(true)
    await userEvent.click(button)
    await expect.poll(atEnd).toBe(true)
    await expect.poll(newestInView).toBe(true)
    expect(errors).toEqual([])
  })
})

describe.each(Object.keys(SCROLLERS) as (keyof typeof SCROLLERS)[])(
  "%s",
  (base) => {
    it("writes the content's aria-busy as true or false, as React does", async () => {
      const {
        MessageScroller,
        MessageScrollerViewport,
        MessageScrollerContent,
      } = SCROLLERS[base]
      const { errors } = await mountView(() => (
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent aria-busy={true} />
            <MessageScrollerContent aria-busy={false} />
          </MessageScrollerViewport>
        </MessageScroller>
      ))
      const busy = [
        ...document.querySelectorAll('[data-slot="message-scroller-content"]'),
      ].map((content) => content.getAttribute("aria-busy"))
      expect(busy).toEqual(["true", "false"])
      expect(errors).toEqual([])
    })
  }
)
