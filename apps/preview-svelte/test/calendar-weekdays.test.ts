/**
 * A calendar's weekday headings tell the seven days apart, on every base: two letters in English,
 * and not in Arabic, where every day's name starts with the article and two letters are the same
 * seven times. A heading also fits its column: a longer name widens it and runs into the next.
 */
import { describe, expect, it } from "vite-plus/test"

import { weekdayHeadings } from "@workspace/vite-config/browser-page"

import { BASES, mountItem } from "./page"

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  it("names the weekdays by two letters in English", async () => {
    const { container, errors } = await mountItem(base, "calendar-demo")
    expect(weekdayHeadings(container).map(({ text }) => text)).toEqual([
      "Su",
      "Mo",
      "Tu",
      "We",
      "Th",
      "Fr",
      "Sa",
    ])
    expect(errors).toEqual([])
  })

  it("names the weekdays apart in Arabic", async () => {
    const { container, errors } = await mountItem(base, "calendar-rtl")
    const headings = weekdayHeadings(container)
    const names = headings.map(({ text }) => text)
    expect(names).toHaveLength(7)
    expect(new Set(names).size, names.join(" ")).toBe(7)
    const widths = headings.map(({ width }) => width)
    expect(new Set(widths).size, widths.join(" ")).toBe(1)
    expect(errors).toEqual([])
  })
})
