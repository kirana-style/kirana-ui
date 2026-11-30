import { join } from "node:path"

import { describe, expect, it } from "vite-plus/test"

import { generate } from "./generate"
import { isPerBase, keepsHandle, perBaseRead } from "./handles"
import { COMBINATIONS, ITEMS } from "./items"
import type { Framework } from "./items"
import type { RecipeHandle, StyleHandle } from "./kirana-stub"
import { css } from "./kirana-stub"

const REGISTRY = join(import.meta.dirname, "..", "..", "..", "registry")

const names = { tokens: new Map(), axes: new Map(), relations: new Map() }

const written = (keepHandle?: (path: string) => boolean) =>
  generate(
    {
      combobox: {
        content: css({ display: "grid" }),
        contentArk: css({ width: "auto" }),
        contentAria: css({ width: "100%" }),
      },
      tooltipArrowArk: css({ display: "block" }),
    },
    names,
    {
      flatten: (h: StyleHandle) => h,
      flattenRecipe: (h: RecipeHandle) => h,
      keepHandle,
      imports: (module) => `./${module}`,
      header: "",
      relationsFrom: (module) => ({ specifier: `./${module}`, own: false }),
    }
  ).code

describe("a module's per-base handles, flattened", () => {
  it("are named for a base's markup by their last name", () => {
    expect(isPerBase("combobox.contentArk")).toBe(true)
    expect(isPerBase("accordion.contentInnerBase")).toBe(true)
    expect(isPerBase("combobox.content")).toBe(false)
    expect(isPerBase("arkade.content")).toBe(false)
  })

  it("keep those the combination reads, and every other handle", () => {
    const read = new Set(["combobox.contentArk"])
    expect(keepsHandle("combobox.contentArk", read)).toBe(true)
    expect(keepsHandle("combobox.contentAria", read)).toBe(false)
    expect(keepsHandle("combobox.content", read)).toBe(true)
  })

  it("leave out an unread one, nested or exported", () => {
    const code = written((path) =>
      keepsHandle(path, new Set(["combobox.contentArk"]))
    )
    expect(code).toContain("contentArk:")
    expect(code).toContain("content:")
    expect(code).not.toContain("contentAria")
    expect(code).not.toContain("tooltipArrowArk")
  })

  it("are written whole when the generator is not flattening", () => {
    const code = written()
    for (const name of ["contentArk", "contentAria", "tooltipArrowArk"])
      expect(code).toContain(name)
  })

  it("follow the files a framework installs on a base, not the name alone", () => {
    const on = (framework: Framework, base: string) =>
      perBaseRead(REGISTRY, framework, base, COMBINATIONS, ITEMS, [
        "combobox.content",
        "combobox.contentArk",
        "combobox.contentReka",
        "combobox.contentAria",
        "trace.contentArk",
        "accordion.contentBase",
      ])
    const reka = on("vue", "reka")
    expect(reka.has("combobox.contentReka")).toBe(true)
    // Reka UI's collapsible renders as Ark UI's does.
    expect(reka.has("trace.contentArk")).toBe(true)
    expect(reka.has("combobox.contentAria")).toBe(false)
    expect(reka.has("accordion.contentBase")).toBe(false)
    // Only per-base handles are looked for.
    expect(reka.has("combobox.content")).toBe(false)
    const base = on("react", "base")
    expect(base.has("accordion.contentBase")).toBe(true)
    expect(base.has("combobox.contentArk")).toBe(false)
    // A base no framework has reads nothing.
    expect(on("react", "reka").size).toBe(0)
  })
})
