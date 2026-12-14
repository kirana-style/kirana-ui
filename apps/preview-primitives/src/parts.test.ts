import { describe, expect, it } from "vite-plus/test"

import { nameParts, partsOf } from "./parts.ts"

const IMPORTS = [
  'import { Tour } from "@kirana-ui/react/tour"',
  'import { Input } from "@kirana-ui/react/input"',
  'import { Toggle as Pressable } from "@kirana-ui/react/toggle"',
  'import type { TourStep } from "@kirana-ui/react"',
].join("\n")

/** One demo's markup: the imports, then `body`. */
const demo = (body: string) => `${IMPORTS}\n${body}`

describe("the parts a demo's markup writes", () => {
  it("names a part with attributes, and one with none", () => {
    expect(nameParts(demo("<Tour.Root open={open}><Tour.Portal>"))).toBe(
      demo(
        '<Tour.Root data-part="Tour.Root" open={open}><Tour.Portal data-part="Tour.Portal">'
      )
    )
  })

  it("names a part written with type arguments as it names one without them", () => {
    expect(nameParts(demo("<Tour.Popup<Step> {...s.popup}>"))).toBe(
      demo('<Tour.Popup<Step> data-part="Tour.Popup" {...s.popup}>')
    )
    expect(nameParts(demo("<Tour.Popup<Map<string, Step>>>"))).toBe(
      demo('<Tour.Popup<Map<string, Step>> data-part="Tour.Popup">')
    )
    // An arrow inside the type arguments closes nothing.
    expect(
      nameParts(demo("<Tour.Popup<(step: Step) => void>\n  open\n>"))
    ).toBe(
      demo(
        '<Tour.Popup<(step: Step) => void> data-part="Tour.Popup"\n  open\n>'
      )
    )
    expect(partsOf(demo("<Tour.Popup<Step> {...s.popup}>"))).toEqual(
      new Set(["Tour.Popup"])
    )
  })

  it("names a tag across lines, one whose first attribute is on the next line, and a self-closing one", () => {
    expect(nameParts(demo("<Tour.Arrow\n  {...s.arrow}\n/>"))).toBe(
      demo('<Tour.Arrow data-part="Tour.Arrow"\n  {...s.arrow}\n/>')
    )
    expect(nameParts(demo("<Tour.Spotlight/>"))).toBe(
      demo('<Tour.Spotlight data-part="Tour.Spotlight"/>')
    )
    expect(nameParts(demo("<Input {...s.input} />"))).toBe(
      demo('<Input data-part="Input" {...s.input} />')
    )
  })

  it("names a part imported under another name by the name the markup uses", () => {
    expect(partsOf(demo("<Pressable {...s.toggle}>Bold</Pressable>"))).toEqual(
      new Set(["Pressable"])
    )
  })

  it("leaves a type's angle brackets, the demo's own components and closing tags alone", () => {
    const body = [
      "const inbox = useRef<HTMLSpanElement>(null)",
      "const steps: Array<Step> = []",
      "function pick<Step,>(step: Step) { return step }",
      "<Folder name={name}><Tour.Next>Next</Tour.Next></Folder>",
    ].join("\n")
    expect(nameParts(demo(body))).toBe(
      demo(body.replace("<Tour.Next>", '<Tour.Next data-part="Tour.Next">'))
    )
    expect(partsOf(demo(body))).toEqual(new Set(["Tour.Next"]))
  })
})
