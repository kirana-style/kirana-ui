import { describe, expect, it } from "vite-plus/test"

import { describeGaps, previewGaps } from "./preview-bases.ts"

const variants = ["react/base", "react/aria", "vue/ark", "vue/reka"]
const labels = new Map([
  ["Base UI", "react/base"],
  ["React Aria", "react/aria"],
  ["Vue · Ark UI", "vue/ark"],
  ["Vue · Reka UI", "vue/reka"],
])

/** The gaps in a source, every variant having every example unless `without` names it. */
const gaps = (
  source: string,
  {
    without = [],
    overridden = [],
  }: { without?: string[]; overridden?: string[] } = {}
) =>
  previewGaps(source, {
    variants,
    labels,
    hasExample: (_item, variant) => !without.includes(variant),
    overridden: (variant) => overridden.includes(variant),
  })

const preview = (combinations: string, extra = "") =>
  `<!-- ::preview item="demo" combinations="${combinations}"${extra} -->`

describe("previewGaps", () => {
  it("names the variants a preview leaves out", () => {
    const found = gaps(`# Page\n\n${preview("react/base,react/aria")}\n`)
    expect(found).toEqual([
      { item: "demo", line: 3, missing: ["vue/ark", "vue/reka"], stale: [] },
    ])
    expect(describeGaps(found)).toContain(
      "line 3, demo: missing vue/ark, vue/reka"
    )
  })

  it("asks only for variants with the example and no override", () => {
    expect(
      gaps(preview("react/base,react/aria"), {
        without: ["vue/ark"],
        overridden: ["vue/reka"],
      })
    ).toEqual([])
  })

  it("leaves a single combination alone", () => {
    expect(gaps(preview("react/base"))).toEqual([])
  })

  it("judges a preview inside an ::only block by the block's variants", () => {
    const source = [
      "<!-- ::start:only vue/ark,vue/reka -->",
      preview("vue/ark,react/base"),
      "<!-- ::end:only -->",
    ].join("\n")
    expect(gaps(source).map((gap) => gap.missing)).toEqual([["vue/reka"]])
  })

  it("judges a preview inside a variant tab by its heading", () => {
    const source = [
      "<!-- ::start:tabs -->",
      "### Base UI, React Aria",
      preview("react/base,vue/ark"),
      "### Vue · Ark UI, Vue · Reka UI",
      preview("vue/ark,vue/reka"),
      "<!-- ::end:tabs -->",
    ].join("\n")
    expect(gaps(source).map((gap) => gap.missing)).toEqual([["react/aria"]])
  })

  it("takes `except` as a deliberate omission, and fails a stale one", () => {
    expect(
      gaps(preview("react/base,react/aria", ' except="vue/ark,vue/reka"'))
    ).toEqual([])
    expect(
      gaps(
        preview("react/base,react/aria,vue/reka", ' except="vue/ark,vue/reka"')
      )
    ).toEqual([{ item: "demo", line: 1, missing: [], stale: ["vue/reka"] }])
  })
})
