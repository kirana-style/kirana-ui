/**
 * A combobox keeps the label it chose over what was typed, on every base: the input holds a value
 * only while its caller holds one, so the combobox's own write is not undone by the next render.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

describe.each(["ark", "reka", "uisdk"] as const)("%s", (base) => {
  it("combobox-demo keeps the label it chose over what was typed", async () => {
    const { errors } = await mountItem(base, "combobox-demo")
    const input = page.getByRole("combobox")
    await userEvent.click(input)
    await userEvent.fill(input, "Nu")
    await userEvent.keyboard("{ArrowDown}")
    await userEvent.keyboard("{Enter}")
    await expect.element(input).toHaveValue("Nuxt.js")
    expect(errors).toEqual([])
  })
})
