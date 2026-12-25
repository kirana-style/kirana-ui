/**
 * A title that shimmers is painted through its own background (`background-clip: text` over
 * transparent letters), so one whose background does not compute is not there to read at all. The
 * shimmer's own demo, the running lines of a trace and the working titles of an attachment each
 * have one, on every base.
 */
import { describe, expect, it } from "vite-plus/test"

import { stylesSettled } from "@workspace/vite-config/browser-page"

import { BASES, mountItem as mountNow } from "./page"

/**
 * The item mounted once its module has loaded and Kirana's stylesheet has settled, as React's tests
 * mount every item: a title read before its styles arrive has none of them.
 */
async function mountItem(base: keyof typeof BASES, item: string) {
  await BASES[base][item]?.()
  await stylesSettled()
  return mountNow(base, item)
}

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  it.each([
    ["shimmer-demo", "p"],
    ["trace-example", '[data-status="running"] > [data-slot="trace-title"]'],
    ["attachment-example", '[data-slot="attachment-title"]'],
  ])("the shimmering titles of %s are painted", async (item, titles) => {
    const { container } = await mountItem(base, item)
    const clear = [...container.querySelectorAll(titles)].filter(
      (title) =>
        getComputedStyle(title).webkitTextFillColor === "rgba(0, 0, 0, 0)"
    )
    expect(clear.length).toBeGreaterThan(0)
    for (const title of clear)
      expect(
        getComputedStyle(title).backgroundImage,
        title.textContent
      ).toContain("gradient")
  })
})
