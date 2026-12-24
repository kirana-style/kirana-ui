import { describe, expect, it } from "vite-plus/test"

import { when, whenAt, whenNested } from "./states"
import type { StateKeys } from "./states"

const focus: StateKeys = {
  base: ":focus-visible",
  aria: "[data-focus-visible]",
  reka: ":focus-visible",
}
const invalid: StateKeys = {
  base: '[aria-invalid="true"]',
  aria: "[data-invalid]",
  reka: '[aria-invalid="true"]',
}

describe("whenNested", () => {
  it("pairs each base's key with the same base's", () => {
    expect(
      whenNested(focus, (at) => ({
        base: "ring",
        ...whenAt(at, invalid, "red"),
      }))
    ).toEqual({
      ":focus-visible": { base: "ring", '[aria-invalid="true"]': "red" },
      "[data-focus-visible]": { base: "ring", "[data-invalid]": "red" },
    })
  })

  it("leaves out the pairs across bases that when() inside when() writes", () => {
    const nested = when(focus, { ...when(invalid, "red") })
    expect(Object.keys(nested[":focus-visible"] ?? {})).toEqual([
      '[aria-invalid="true"]',
      "[data-invalid]",
    ])
  })

  it("pairs Base UI's keys with Kirana Primitives', whose vocabulary they write", () => {
    const open: StateKeys = { base: "[data-open]" }
    const highlighted: StateKeys = {
      base: "[data-highlighted]",
      kirana: "[data-active]",
      aria: "[data-focused]",
    }
    expect(
      whenNested(open, (at) => ({ ...whenAt(at, highlighted, "accent") }))
    ).toEqual({
      "[data-open]": {
        "[data-highlighted]": "accent",
        "[data-active]": "accent",
      },
    })
    expect(
      whenNested({ kirana: "[data-shown]" }, (at) =>
        whenAt(at, highlighted, "accent")
      )
    ).toEqual({
      "[data-shown]": {
        "[data-highlighted]": "accent",
        "[data-active]": "accent",
      },
    })
  })

  it("writes nothing under a base the inner state has no key for", () => {
    expect(
      whenNested({ ark: "[data-state=open]" }, (at) => ({
        base: "x",
        ...whenAt(at, invalid, "red"),
      }))
    ).toEqual({ "[data-state=open]": { base: "x" } })
  })
})
