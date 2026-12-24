/**
 * A select that opens on a row in the middle of its list keeps the list in place while its scroll
 * arrows appear beside it. Where the browser has no `moveBefore` (Safari), Solid puts siblings in
 * on both sides of an element at once by taking the element out of the page and back, which loses
 * its scroll. Whether the two arrows come in one update or two is the primitive's timing, so each
 * sits in an element that is always in the popup; this holds the list's place either way.
 */
import { expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { stylesSettled } from "@workspace/vite-config/browser-page"

import { BASES, mountItem as mountNow } from "./page"

/** Mounted once its module has loaded and the styles have settled: a list needs its height. */
async function mountItem(base: keyof typeof BASES, item: string) {
  await BASES[base][item]?.()
  await stylesSettled()
  return mountNow(base, item)
}

/** Whether the chosen row is inside the list's scrolled view. */
function chosenInView() {
  const list = document.querySelector<HTMLElement>('[role="listbox"]')
  const chosen = document.querySelector<HTMLElement>(
    '[role="option"][aria-selected="true"]'
  )
  if (!list || !chosen) return false
  const view = list.getBoundingClientRect()
  const row = chosen.getBoundingClientRect()
  return row.top >= view.top - 1 && row.bottom <= view.bottom + 1
}

it.each(["uisdk", "kirana"] as const)(
  "%s: a long select reopens scrolled to a row in its middle",
  async (base) => {
    // A window shorter than the list, so the list scrolls in any engine's default window.
    await page.viewport(800, 480)
    const { errors } = await mountItem(base, "select-scrollable")
    const trigger = page.getByRole("combobox")
    await userEvent.click(trigger)
    // A row in the middle, so the list opens with more of it above and below, and both arrows
    // appear at once: Solid moves an element when siblings come in on both sides of it.
    await userEvent.keyboard("{End}")
    for (let step = 0; step < 14; step++) await userEvent.keyboard("{ArrowUp}")
    await userEvent.keyboard("{Enter}")
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false")

    // Every list taken out of the page from here until the popup closes.
    const taken: Element[] = []
    const watch = new MutationObserver((records) => {
      for (const record of records)
        for (const node of record.removedNodes)
          if (node instanceof Element && node.matches('[role="listbox"]'))
            taken.push(node)
    })
    watch.observe(document.body, { childList: true, subtree: true })
    await userEvent.click(trigger)
    const list = await expect
      .poll(() => document.querySelector<HTMLElement>('[role="listbox"]'))
      .not.toBeNull()
      .then(() => document.querySelector<HTMLElement>('[role="listbox"]')!)
    // The list is longer than its popup, so it opens scrolled, both arrows showing.
    expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
    for (const direction of ["up", "down"])
      await expect
        .poll(() =>
          document.querySelector(
            `[data-slot="select-scroll-${direction}-button"]`
          )
        )
        .not.toBeNull()
    await expect.poll(chosenInView).toBe(true)
    // And still so once the arrows have settled.
    await new Promise((done) => setTimeout(done, 300))
    expect(chosenInView()).toBe(true)
    watch.disconnect()
    expect(taken).toEqual([])
    await userEvent.keyboard("{Escape}")
    expect(errors).toEqual([])
  }
)
