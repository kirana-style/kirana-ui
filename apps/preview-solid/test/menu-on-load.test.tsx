/**
 * A block's menu that opens as the page loads is open: a popover's controlled `open`, set in the
 * block's `onMount`, reaches the popover.
 */
import { expect, it } from "vite-plus/test"

import { mountItem } from "./page"

it("sidebar-10's menu is open on load", async () => {
  const { errors } = await mountItem("ark", "sidebar-10")
  await expect
    .poll(() => document.querySelector("[data-slot=popover-content]"))
    .not.toBeNull()
  expect(errors).toEqual([])
})
