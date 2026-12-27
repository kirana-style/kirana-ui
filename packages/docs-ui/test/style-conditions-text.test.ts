import { describe, expect, it } from "vite-plus/test"

import type { PartConditions } from "../src/markdown/style-conditions-text"
import {
  alsoEnding,
  inStyle,
  optionsText,
  readParts,
  titled,
} from "../src/markdown/style-conditions-text"

describe("the words of Overriding styles", () => {
  it("says a recipe's options by their group", () => {
    expect(optionsText(["variant=outline", "variant=ghost", "size=sm"])).toBe(
      "variant outline, ghost and size sm"
    )
    expect(optionsText([])).toBe("")
  })

  it("titles a style", () => {
    expect(titled("nova")).toBe("Nova")
  })

  it("ends the sentence on a component a part takes its style from by whether it adds rows", () => {
    expect(alsoEnding(true)).toBe(
      " style too, whose page lists its conditions. Below, the ones it adds."
    )
    expect(alsoEnding(false)).toBe(" style, whose page lists its conditions.")
  })

  it("reads the directive's parts, and nothing from what is not them", () => {
    const parts: PartConditions[] = [{ part: "Toast", rows: [] }]
    expect(readParts(encodeURIComponent(JSON.stringify(parts)))).toEqual(parts)
    expect(readParts("%E0%A4%A")).toBeUndefined()
    expect(readParts("not json")).toBeUndefined()
  })
})

describe("inStyle", () => {
  const parts: PartConditions[] = [
    {
      part: "ToastAction",
      rows: [
        [["color"], [{ text: "hover" }, { text: "open", styles: ["lyra"] }]],
        [["width"], [{ text: "from `sm`", styles: ["lyra"] }]],
      ],
    },
    {
      part: "ToastClose",
      rows: [[["color"], [{ text: "hover", styles: ["lyra"] }]]],
      also: [{ name: "button", title: "Button" }],
    },
    {
      part: "ToastTitle",
      rows: [[["color"], [{ text: "hover", styles: ["lyra"] }]]],
    },
  ]

  it("keeps every condition of the style it is drawn in", () => {
    expect(inStyle(parts, "lyra")).toEqual(parts)
  })

  it("leaves out what only other styles set, and a part with nothing left to say", () => {
    expect(inStyle(parts, "nova")).toEqual([
      { part: "ToastAction", rows: [[["color"], [{ text: "hover" }]]] },
      // Its rows gone, it still names the component it takes its style from.
      {
        part: "ToastClose",
        rows: [],
        also: [{ name: "button", title: "Button" }],
      },
    ])
  })
})
