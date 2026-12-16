import { describe, expect, it } from "vite-plus/test"

import { emitted, inFramework } from "./framework-code"
import type { Framework } from "./framework-code"
import { partsOf } from "./registry-parts"

/** A page's text on one variant, from the registry's own parts. */
const on = (variant: string, page: string, item = "rating") =>
  inFramework(page, variant.split("/")[0] as Framework, partsOf(variant, item))
const fenced = (code: string, lang = "tsx") => `\`\`\`${lang}\n${code}\n\`\`\``

describe("a shared sample", () => {
  const field = fenced(
    `<Field>
  <FieldLabel htmlFor="email">Email</FieldLabel>
  <Progress value={56} sx={styles.bar} />
  {/* An error */}
</Field>`
  )

  it("is a template on Vue", () => {
    expect(on("vue/ark", field)).toBe(
      fenced(
        `<template>
  <Field>
    <FieldLabel for="email">Email</FieldLabel>
    <Progress :value="56" :sx="styles.bar" />
    <!-- An error -->
  </Field>
</template>`,
        "vue"
      )
    )
  })

  it("is Svelte's markup on Svelte, and JSX still on Solid", () => {
    expect(on("svelte/bits", field)).toContain(
      `<FieldLabel for="email">Email</FieldLabel>\n  <Progress value={56} sx={styles.bar} />\n  <!-- An error -->`
    )
    expect(on("solid/ark", field)).toContain(
      `<FieldLabel for="email">Email</FieldLabel>`
    )
    expect(on("react/base", field)).toBe(field)
  })

  it("is the registry's own elements on Angular", () => {
    expect(on("angular/ng", field)).toBe(
      fenced(
        `<div kuiField>
  <label kuiFieldLabel for="email">Email</label>
  <div kuiProgress [value]="56" [sx]="styles.bar"></div>
  <!-- An error -->
</div>`,
        "html"
      )
    )
  })

  it("keeps its script beside its markup", () => {
    const sample = fenced(
      `const wide = css({ width: "24rem" })\n\n;<Progress sx={wide} />`
    )
    expect(on("vue/ark", sample)).toContain(
      `<script setup lang="ts">\nconst wide = css({ width: "24rem" })\n</script>\n\n<template>`
    )
    expect(on("angular/ng", sample)).toBe(
      `${fenced(`const wide = css({ width: "24rem" })`, "ts")}\n\n${fenced(`<div kuiProgress [sx]="wide"></div>`, "html")}`
    )
  })

  it("holds what React gives as a prop", () => {
    const chart = fenced(
      `<ChartContainer definition={chart} tooltip={<ChartTooltipContent hideLabel />} />`
    )
    expect(on("vue/ark", chart, "chart")).toContain("<template #tooltip>")
    expect(on("svelte/ark", chart, "chart")).toContain("{#snippet tooltip()}")
    expect(on("angular/ng", chart, "chart")).toContain(
      `<ng-template kuiChartTooltip>\n    <div kuiChartTooltipContent [hideLabel]="true"></div>\n  </ng-template>`
    )
  })

  it("that has no counterpart fails, saying where", () => {
    const page = `## Usage\n\n${fenced("const [open, setOpen] = React.useState(false)")}`
    for (const variant of ["vue/ark", "svelte/ark", "solid/ark", "angular/ng"])
      expect(() => on(variant, page)).toThrow(
        "## Usage: a sample has no counterpart: its script is React's (React.)"
      )
    expect(() =>
      on("vue/ark", fenced("<A>{rows.map((row) => row.name)}</A>"))
    ).toThrow("a child that is an expression")
    expect(() => on("angular/ng", fenced("<Nothing />"))).toThrow(
      "no Angular part is named Nothing on this base"
    )
  })
})

describe("a table", () => {
  const row = (prop: string, type: string) =>
    `| \`${prop}\` | \`${type}\` | - | Said. |`
  const change = row(
    "onValueChange",
    "(value: string \\| null, details: ChangeDetails) => void"
  )

  it("names an event as the part does", () => {
    expect(on("vue/kirana", change)).toContain("| `@value-change` |")
    expect(on("angular/kirana", change)).toBe(
      "| `(valueChanged)` | `{ value: string \\| null; details: ChangeDetails }` | - | Said. |"
    )
    expect(on("svelte/kirana", change)).toBe(change)
    expect(
      on(
        "angular/kirana",
        row("onCopy", "(value: string) => void"),
        "copy-button"
      )
    ).toBe("| `(copied)` | `string` | - | Said. |")
  })

  it("fails on an event the part does not have", () => {
    expect(() => on("vue/kirana", row("onNothing", "() => void"))).toThrow(
      "`onNothing`: no event of that name on this page's vue parts"
    )
  })

  it("says what a child is, and what it is given", () => {
    const child = row("children", "(place: number) => ReactNode")
    expect(on("vue/kirana", child)).toContain(
      "| default slot | `{ place: number }` |"
    )
    expect(on("svelte/kirana", child)).toContain("`Snippet<[place: number]>`")
    expect(on("angular/kirana", child)).toContain(
      "| content | `let place: number` |"
    )
    expect(on("solid/kirana", row("children", "ReactNode"))).toContain(
      "`JSX.Element`"
    )
  })
})

it("says what an output emits", () => {
  expect(emitted("() => void")).toBe("void")
  expect(emitted("(files: File[]) => void")).toBe("File[]")
  expect(emitted("(a: Map<string, number>, b?: () => void) => void")).toBe(
    "{ a: Map<string, number>; b?: () => void }"
  )
})
