import { narrow } from "@workspace/docs-core/variants.ts"
import { describe, expect, it } from "vite-plus/test"

import {
  describeEmpty,
  emptySections,
  missingSections,
} from "./empty-sections.ts"

const variants = [
  { id: "react/base", label: "Base UI", name: "React with Base UI" },
  { id: "vue/ark", label: "Vue · Ark UI", name: "Vue with Ark UI" },
]

/** The empty headings of a source's page for each variant. */
const empty = (source: string) =>
  Object.fromEntries(
    variants.map(({ id }) => [id, emptySections(narrow(source, id, variants))])
  )

describe("emptySections", () => {
  it("names an Installation whose embed leaves a variant out", () => {
    const source = [
      "## Installation",
      '<!-- ::installation name="tree" combinations="react/base" -->',
      "## Usage",
      "Draw it.",
    ].join("\n\n")
    expect(empty(source)).toEqual({
      "react/base": [],
      "vue/ark": ["Installation"],
    })
  })

  it("names a Usage whose tabs have none for a variant", () => {
    const source = [
      "## Usage",
      "<!-- ::start:tabs -->",
      "### Base UI",
      "```tsx\n<Button />\n```",
      "<!-- ::end:tabs -->",
      "## API Reference",
      "<!-- ::start:only vue/ark -->",
      "See Ark UI's.",
      "<!-- ::end:only -->",
    ].join("\n\n")
    expect(empty(source)).toEqual({
      "react/base": ["API Reference"],
      "vue/ark": ["Usage"],
    })
  })

  it("takes a deeper heading as something, and judges it by itself", () => {
    expect(emptySections("## Examples\n\n### Basic\n\nText.")).toEqual([])
    expect(
      emptySections("## Examples\n\n### Basic\n\n## RTL\n\nText.")
    ).toEqual(["Basic"])
  })

  it("reads no heading inside a code block or the frontmatter", () => {
    expect(
      emptySections(
        "---\n# a note\ntitle: x\n---\n## Run\n\n```sh\n## one\n```"
      )
    ).toEqual([])
  })

  it("counts an embed, and not a block's marks or a note", () => {
    expect(emptySections('## Demo\n\n<!-- ::preview item="demo" -->')).toEqual(
      []
    )
    expect(
      emptySections(
        "## Demo\n\n<!-- A note,\non two lines. -->\n\n<!-- ::start:steps -->\n\n<!-- ::end:steps -->"
      )
    ).toEqual(["Demo"])
  })

  it("leaves an embed pinned to one combination to the page it is on", () => {
    const pinned =
      '## The bridge\n\n<!-- ::preview item="agent-bridge-demo" combinations="react/base" -->'
    expect(emptySections(pinned)).toEqual([])
  })
})

describe("missingSections", () => {
  it("names the install command a variant loses under other words", () => {
    const source = [
      "## Installation",
      '<!-- ::installation name="toast" combinations="react/base" -->',
      "Then add the toaster to your layout.",
    ].join("\n\n")
    const missing = (id: string) =>
      missingSections(source, narrow(source, id, variants))
    expect(missing("react/base")).toEqual([])
    expect(missing("vue/ark")).toEqual(["Installation's command"])
  })
})

describe("describeEmpty", () => {
  it("names each heading once, with its variants", () => {
    const message = describeEmpty(
      new Map([
        ["react/base", []],
        ["vue/ark", ["Usage"]],
        ["vue/reka", ["Usage"]],
      ])
    )
    expect(message).toContain("Usage: vue/ark, vue/reka")
    expect(describeEmpty(new Map([["react/base", []]]))).toBeUndefined()
  })
})
