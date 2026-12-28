/**
 * The row a context menu's submenu opens from stays highlighted while the pointer is in the submenu,
 * on every base, as the dropdown menu's does: it says which row the submenu is of.
 */
import { expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { openSubmenuRow } from "@workspace/vite-config/browser-page"

import { BASES, mountItem } from "./page"

it.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", async (base) => {
  const { container, errors } = await mountItem(base, "context-menu-submenu")
  const rows = await openSubmenuRow(container, {
    userEvent,
    poll: (holds) => expect.poll(holds).toBe(true),
  })
  await expect.poll(() => rows().open === rows().highlighted).toBe(true)
  expect(rows().open).not.toBe(rows().plain)
  expect(errors).toEqual([])
})
