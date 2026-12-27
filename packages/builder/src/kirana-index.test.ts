import { check } from "@kirana-style/registry"
import { describe, expect, it } from "vite-plus/test"

import {
  BASE_RUNTIMES,
  FRAMEWORK_BASES,
  defaultBaseOn,
} from "../../../registry/core/config"
import type { Framework } from "./items"
import { KIRANA_INDEX, indexDefaultBases } from "./kirana-items"

const FRAMEWORKS = Object.keys(FRAMEWORK_BASES) as Framework[]

/** The runtime a base needs, where it is not its framework's own major (the index's `requires`). */
const needs = (framework: Framework, base: string): string | undefined =>
  (BASE_RUNTIMES as Partial<Record<Framework, Record<string, string>>>)[
    framework
  ]?.[base]

/**
 * The base `kirana-style ui` gives a project that names none: of the index's `defaultBase` for its
 * framework, the first that runs on the project's runtime.
 */
function takenOn(framework: Framework, runtime?: string): string | undefined {
  const named = indexDefaultBases()[framework]
  return [named ?? []].flat().find((base) => needs(framework, base) === runtime)
}

/** An index with one item on every framework and base, and the default bases given. */
const indexWith = (
  defaultBase: ReturnType<typeof indexDefaultBases>,
  frameworks: Partial<Record<Framework, readonly string[]>> = FRAMEWORK_BASES
) => ({
  $schema: KIRANA_INDEX,
  name: "Kirana UI",
  homepage: "https://ui.kirana.style",
  defaultBase,
  requires: BASE_RUNTIMES,
  items: [
    {
      name: "button",
      type: "component",
      version: "0.0.0",
      frameworks: Object.fromEntries(
        Object.entries(frameworks).map(([framework, bases]) => [
          framework,
          [...bases],
        ])
      ),
    },
  ],
})

describe("the index's default bases", () => {
  it("name Kirana Primitives on every framework, and on Solid Ark UI after it", () => {
    expect(indexDefaultBases()).toEqual({
      react: "kirana",
      vue: "kirana",
      svelte: "kirana",
      solid: ["kirana", "ark"],
      angular: "kirana",
    })
  })

  it("give a project on each runtime that runtime's default", () => {
    for (const framework of FRAMEWORKS)
      expect(takenOn(framework)).toBe(defaultBaseOn(framework))
    expect(takenOn("solid")).toBe("ark")
    expect(takenOn("solid", "solid2")).toBe("kirana")
  })

  it("pass Kirana's check of an index", () => {
    expect(check(indexWith(indexDefaultBases())).problems).toEqual([])
  })

  it("are held by Kirana's check to the bases the items have", () => {
    const problems = check(
      indexWith(indexDefaultBases(), {
        ...FRAMEWORK_BASES,
        solid: FRAMEWORK_BASES.solid.filter((base) => base !== "ark"),
      })
    ).problems
    expect(problems.map(({ pointer }) => pointer)).toEqual([
      "/defaultBase/solid/1",
    ])
  })
})
