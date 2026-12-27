import { describe, expect, it } from "vite-plus/test"

import { marker } from "../../../../packages/builder/src/markers.ts"

import type { Counted, PartConditions } from "./style-conditions.ts"
import {
  CALLER,
  HANDED,
  aliasesIn,
  elementAt,
  grouped,
  importOf,
  literalOptions,
  outermost,
  partAt,
  plainStyleConditions,
  published,
  selectorAttributes,
  uncommented,
  withInherited,
  withStyleConditions,
  words,
  wordsFor,
} from "./style-conditions.ts"

const BREAKPOINTS = new Map([["@media (width >= 40rem)", "sm"]])

const PARTS: PartConditions[] = [
  {
    part: "ToastAction",
    rows: [
      [
        ["color"],
        [
          { text: "hover", key: ":hover" },
          { text: "open", variants: ["variant=outline", "size=sm"] },
        ],
      ],
    ],
    also: [{ name: "button", title: "Button" }],
  },
  { part: "ToastClose", rows: [], also: [{ name: "button", title: "Button" }] },
  {
    part: "ToastTitle",
    rows: [[["width", "left"], [{ text: "`a|b`", styles: ["lyra", "mira"] }]]],
  },
]

describe("withStyleConditions", () => {
  const section = (parts: readonly PartConditions[]) =>
    `## Overriding styles\n\n<!-- ::style-conditions guide="/docs/kirana/writing-a-style#change-one-use" parts="${encodeURIComponent(JSON.stringify(parts))}" -->\n`

  it("leaves a page with no table as it is", () => {
    expect(withStyleConditions("# Toast\n", undefined)).toBe("# Toast\n")
    expect(withStyleConditions("# Toast\n", [])).toBe("# Toast\n")
  })

  it("puts the section after the API reference, before the next section", () => {
    const page = [
      "# Toast",
      "## API Reference",
      "Props.",
      "## Changelog",
      "Notes.",
    ].join("\n")
    expect(withStyleConditions(page, PARTS)).toBe(
      [
        "# Toast",
        "## API Reference",
        "Props.",
        section(PARTS),
        "## Changelog",
        "Notes.",
      ].join("\n")
    )
  })

  it("reads no heading inside a code fence", () => {
    const page = [
      "## API Reference",
      "```md",
      "## Not a section",
      "```",
      "Props.",
    ].join("\n")
    expect(withStyleConditions(page, PARTS)).toBe(
      `${page}\n\n${section(PARTS)}`
    )
  })

  it("ends a page with no API reference", () => {
    expect(withStyleConditions("# Toast\n\nText.\n\n", PARTS)).toBe(
      `# Toast\n\nText.\n\n${section(PARTS)}`
    )
  })
})

describe("plainStyleConditions", () => {
  const plain = plainStyleConditions({
    guide: "/docs/guide",
    parts: encodeURIComponent(JSON.stringify(PARTS)),
  })

  it("opens on the paragraph and links the guide", () => {
    expect(plain).toMatch(
      /^Your `sx` replaces only the value a part sets without a condition\./
    )
    expect(plain).toContain("See [Writing a style](/docs/guide).")
  })

  it("names the component a part takes its style from, with or without rows of its own", () => {
    expect(plain).toContain(
      "### ToastAction\n\nIt takes on [Button](/docs/components/button#overriding-styles)'s style too, whose page lists its conditions. Below, the ones it adds."
    )
    expect(plain).toContain(
      "### ToastClose\n\nIt takes on [Button](/docs/components/button#overriding-styles)'s style, whose page lists its conditions."
    )
  })

  it("writes a row's conditions with their keys, options and styles, its pipes escaped", () => {
    expect(plain).toContain(
      "| `color` | hover (`:hover`); open, for variant outline and size sm |"
    )
    expect(plain).toContain("| `width`, `left` | `a\\|b`, in Lyra, Mira only |")
  })
})

describe("words", () => {
  const said = (condition: string) => words(condition, BREAKPOINTS)

  it("says a state, a pseudo-class and an attribute in words, with the key written", () => {
    expect(said(":hover")).toEqual({ text: "hover", key: ":hover" })
    expect(said("[data-highlighted]")).toEqual({
      text: "highlighted",
      key: "[data-highlighted]",
    })
    expect(said('[data-state="open"]')).toEqual({
      text: "open",
      key: '[data-state="open"]',
    })
    expect(said('[data-orientation="vertical"]')).toEqual({
      text: '`data-orientation="vertical"`',
      key: '[data-orientation="vertical"]',
    })
  })

  it("names a breakpoint, a media query and a direction", () => {
    expect(said("@media (width >= 40rem)").text).toBe("from `sm`")
    expect(said("@media (prefers-color-scheme: dark)").text).toBe(
      "dark (system)"
    )
    expect(said("@media (prefers-reduced-motion: reduce)").text).toBe(
      "reduced motion"
    )
    expect(said(":dir(rtl)").text).toBe("right to left")
  })

  it("says where a part sits: inside a component, or its child", () => {
    expect(said(':is([data-slot="card"] *)').text).toBe("inside `card`")
    expect(said(':is([data-slot="card"] > *)').text).toBe("child of `card`")
  })

  it("writes a state key as its key, and a relation's read in words", () => {
    expect(
      said(marker({ kind: "state", base: "base", key: "[data-open]" }))
    ).toEqual({ text: "open", key: "[data-open]" })
    expect(
      said(
        marker({
          kind: "read",
          relation: "ui",
          how: "within",
          condition: '[data-mode="dark"]',
        })
      )
    ).toEqual({ text: "dark" })
    expect(
      said(
        marker({
          kind: "read",
          relation: "card",
          how: "within",
          condition: '[data-size="sm"]',
        })
      )
    ).toEqual({ text: 'inside `card` with `data-size="sm"`' })
  })

  it("marks a selector too long to show", () => {
    const long = `:is(${'[data-slot="button-group"] '.repeat(4)}> *)`
    expect(said(long)).toEqual({ text: long, long: true })
  })
})

describe("wordsFor", () => {
  it("joins a set's conditions and writes its keys where its words differ", () => {
    expect(wordsFor([":hover", "[data-open]"], BREAKPOINTS)).toEqual({
      text: "hover + open",
      key: ":hover + [data-open]",
      set: ["hover", "open"],
    })
    expect(wordsFor(['[data-size="sm"]'], BREAKPOINTS)).toEqual({
      text: '`data-size="sm"`',
      set: ['`data-size="sm"`'],
    })
  })

  it("says each condition once", () => {
    expect(wordsFor([":hover", ":hover"], BREAKPOINTS).set).toEqual(["hover"])
  })

  it("names a set inside a long selector of another component's by that component", () => {
    const joined = `:is([data-slot="button-group"] > ${'[data-orientation="horizontal"] '.repeat(3)}*)`
    expect(wordsFor([joined, ":hover"], BREAKPOINTS)).toEqual({
      text: "in `button-group`",
      set: ["in `button-group`"],
    })
  })
})

describe("reading the markup", () => {
  it("takes a recipe call's literal options", () => {
    expect(literalOptions('{ variant: "ghost", size: sm }')).toEqual({
      variant: "ghost",
    })
  })

  it("knows a style module's exports by the names a file gives them", () => {
    const text = [
      'import { toast as styles, badge } from "../../../styles/toast.styles"',
      'import { menu as m } from "./other"',
    ].join("\n")
    expect(aliasesIn(text)).toEqual(new Map([["styles", "toast"]]))
  })

  it("tells the caller's style from a part's own", () => {
    for (const caller of [
      "sx",
      "props.sx",
      "local.sx",
      "this.sx()",
      "className",
      "className as Sx",
      "class",
    ])
      expect(CALLER.test(caller), caller).toBe(true)
    for (const own of ["styles.action", "[styles.action, sx]", "sxProp"])
      expect(CALLER.test(own), own).toBe(false)
  })

  it("finds the caller's style handed on whole", () => {
    const text =
      '<A sx={sx} /> <B :sx="props.sx" /> <C data-sx={x} /> <input kuiField [sx]="sx()" />'
    expect(
      [...text.matchAll(HANDED)].map(
        (match) => match[1] ?? match[2] ?? match[3]
      )
    ).toEqual(["sx", "props.sx", "sx()"])
  })

  it("reads the attributes an Angular selector matches", () => {
    expect(selectorAttributes("button[kuiButton], a[kuiButton]")).toEqual([
      "kuiButton",
    ])
    expect(selectorAttributes("[kuiCommandField]")).toEqual(["kuiCommandField"])
  })

  it("reads a file without its comments", () => {
    expect(
      uncommented("a /* b */ c\n  // d\ne").replace(/\s+/g, " ").trim()
    ).toBe("a c e")
  })

  it("names the part a composition belongs to on each framework", () => {
    const react = "function Toast() {}\nfunction ToastAction() { here }"
    expect(partAt("toast.tsx", react, react.indexOf("here"))).toBe(
      "ToastAction"
    )
    const solid = "const ToastTitle = (props) => { here }"
    expect(partAt("toast.tsx", solid, solid.indexOf("here"))).toBe("ToastTitle")
    const angular =
      "export class ToastRoot {}\nexport class ToastAction { here }"
    expect(partAt("toast.ts", angular, angular.indexOf("here"))).toBe(
      "ToastAction"
    )
    expect(partAt("ui/toast/ToastAction.vue", "", 0)).toBe("ToastAction")
    expect(partAt("ui/toast/ToastAction.svelte", "", 0)).toBe("ToastAction")
  })

  it("names an Angular template's part by the class its decorator is on", () => {
    const text = [
      "class CommandField { part = partSx(a, this.sx()) }",
      '@Component({ template: `<input kuiCommandField [sx]="sx()" />` })',
      "class CommandInput {}",
      "@Directive()",
      "abstract class Trigger { part = partSx(b, this.sx()) }",
    ].join("\n")
    expect(partAt("command.ts", text, text.indexOf("partSx(a"))).toBe(
      "CommandField"
    )
    expect(partAt("command.ts", text, text.indexOf('[sx]="sx()"'))).toBe(
      "CommandInput"
    )
    expect(partAt("command.ts", text, text.indexOf("partSx(b"))).toBe("Trigger")
  })

  it("gives an Angular part the styles of the class it extends", () => {
    const text = [
      "abstract class Trigger {}",
      "class EditTrigger extends Trigger {}",
      "class SaveTrigger extends Trigger {}",
    ].join("\n")
    const parts = new Map([
      ["Trigger", ["button"]],
      ["SaveTrigger", ["save"]],
    ])
    expect(withInherited(text, parts)).toEqual(
      new Map([
        ["SaveTrigger", ["button", "save"]],
        ["EditTrigger", ["button"]],
      ])
    )
  })
})

describe("elementAt", () => {
  const at = (text: string, mark = "sx=") => elementAt(text, text.indexOf(mark))

  it("finds the component a composition is given to, with the attributes given as text", () => {
    const react = `<ToastPrimitive.Action render={render ?? (<Button variant="outline" size="sm" sx={[styles.action, sx]} />)} {...props} />`
    expect(at(react)).toEqual({
      name: "Button",
      attributes: { variant: "outline", size: "sm" },
      bare: [],
    })
    const vue = `<Button variant="ghost" :size="size" :sx="[styles.close, sx]" @click="() => n > 1">`
    expect(at(vue, ":sx=")).toEqual({
      name: "Button",
      attributes: { variant: "ghost" },
      bare: [],
    })
  })

  it("passes over an element closed before the composition", () => {
    const text = `<Outer render={<Inner variant="x" />} kind="y" sx={[a, sx]}>`
    expect(at(text)).toEqual({
      name: "Outer",
      attributes: { kind: "y" },
      bare: [],
    })
  })

  it("reads no attribute inside an expression, and no generic as an element", () => {
    const text = `const state = useState<Item | null>(null)\nreturn <Item onClick={() => go({ variant: "a" })} sx={[a, sx]} />`
    expect(at(text)).toEqual({ name: "Item", attributes: {}, bare: [] })
  })

  it("names the attributes given no value, as an Angular directive is given", () => {
    const text = `<input\n  kuiCommandField\n  disabled\n  [attr.placeholder]="placeholder() ?? null"\n  variant="outline"\n  [sx]="sx()"\n/>`
    expect(at(text, "[sx]=")).toEqual({
      name: "input",
      attributes: { variant: "outline" },
      bare: ["kuiCommandField", "disabled"],
    })
  })

  it("finds nothing outside a tag", () => {
    const text = "<div />\nconst own = styleProps(a, sx)"
    expect(elementAt(text, text.indexOf("styleProps"))).toBeUndefined()
  })
})

describe("importOf", () => {
  const text = [
    'import type { Sx } from "../../../lib/sx"',
    'import { Button, buttonVariants as variants } from "./button"',
    'import Label from "../label/Label.vue"',
    'import * as Dialog from "@base-ui/react/dialog"',
  ].join("\n")

  it("finds the module a name is imported from, as written", () => {
    expect(importOf(text, "Button")).toBe("./button")
    expect(importOf(text, "variants")).toBe("./button")
    expect(importOf(text, "Label")).toBe("../label/Label.vue")
    expect(importOf(text, "Dialog")).toBe("@base-ui/react/dialog")
  })

  it("reads no type-only import, and no name it does not import", () => {
    expect(importOf(text, "Sx")).toBeUndefined()
    expect(importOf(text, "buttonVariants")).toBeUndefined()
  })
})

describe("the tables", () => {
  const counted = (set: string[], more: Partial<Counted> = {}): Counted => ({
    text: set.join(" + "),
    set,
    ...more,
  })

  it("keeps a condition set no smaller one holds around", () => {
    const hover = counted(["hover"])
    const both = counted(["hover", "open"])
    const lyra = counted(["hover", "open"], { styles: ["lyra"] })
    const hoverInMira = counted(["hover"], { styles: ["mira"] })
    expect(outermost([hover, both])).toEqual([hover])
    // Set in a style the smaller one is not set in: it says more.
    expect(outermost([hoverInMira, lyra])).toEqual([hoverInMira, lyra])
  })

  it("publishes a condition without its set", () => {
    expect(
      published(counted(["hover"], { key: ":hover", variants: ["size=sm"] }))
    ).toEqual({ text: "hover", key: ":hover", variants: ["size=sm"] })
  })

  it("puts the properties set under the same conditions in one row", () => {
    const hover = [{ text: "hover", key: ":hover" }]
    expect(
      grouped([
        ["color", hover],
        ["width", [{ text: "open" }]],
        ["backgroundColor", hover],
      ])
    ).toEqual([
      [["color", "backgroundColor"], hover],
      [["width"], [{ text: "open" }]],
    ])
  })
})
