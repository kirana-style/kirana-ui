/**
 * Pressing a label checks the control it names, on every base: the label reaches the part's
 * element when it is a button, and its hidden native input otherwise.
 */
import { describe, expect, it } from "vite-plus/test"
import { page } from "vite-plus/test/browser"

import { pressLabel } from "@workspace/vite-config/browser-page"

import { BASES, mountItem, settle } from "./page"

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  it.each(["checkbox-basic", "switch-demo", "radio-group-demo"])(
    "%s's label checks its control",
    async (item) => {
      const { container, errors } = await mountItem(base, item)
      const pressed = await pressLabel(container, { page, settle })
      expect(pressed, pressed.control).toMatchObject({
        before: false,
        after: true,
      })
      expect(errors).toEqual([])
    }
  )
})
