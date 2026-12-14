/**
 * The toasts behind the front one peek out, each a tenth smaller. One transform draws it from what
 * the library writes on each toast, so a variable the library leaves out at rest (Kirana
 * Primitives writes the swipe's only while a toast is dragged) would drop the whole of it, and
 * the toasts would lie flat on one another.
 */
import { expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

/** How much a toast is scaled, as it is drawn now. */
const scaleOf = (toast: Element) => {
  const { transform } = getComputedStyle(toast)
  return transform === "none" ? transform : new DOMMatrix(transform).a
}

it.each(["base", "kirana"] as const)(
  "on %s, three toasts stack behind one another",
  async (base) => {
    const { container } = await mountItem(base, "toast-types")
    const [add] = container.querySelectorAll("button")
    for (let count = 0; count < 3; count++) await userEvent.click(add!)
    await expect
      .poll(() =>
        [...document.querySelectorAll('[data-slot="toast"]')].map(scaleOf)
      )
      .toEqual([1, expect.closeTo(0.9), expect.closeTo(0.8)])
  }
)
