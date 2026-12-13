/**
 * A title that shimmers is painted through its own background (`background-clip: text` over
 * transparent letters), so one whose background does not compute is not there to read at all. The
 * running lines of a trace and the working titles of an attachment each have one.
 */
import { expect, it } from "vite-plus/test"

import { mountItem } from "./page"

it.each([
  ["trace-example", '[data-status="running"] > [data-slot="trace-title"]'],
  ["attachment-example", '[data-slot="attachment-title"]'],
])("the shimmering titles of %s are painted", async (item, titles) => {
  const { container } = await mountItem("base", item)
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
