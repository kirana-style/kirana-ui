import { readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vite-plus/test"

import { KIRANA_RANGE, OLDEST_KIRANA } from "./kirana-range"

const workspace = JSON.parse(
  readFileSync(join(import.meta.dirname, "../../../package.json"), "utf8")
) as { workspaces: { catalog: Record<string, string> } }

const parts = (release: string) => release.split(".").map(Number)

describe("the Kirana an item needs", () => {
  it("is a range from one release, with no end", () => {
    expect(OLDEST_KIRANA).toMatch(/^\d+\.\d+\.\d+$/)
    expect(KIRANA_RANGE).toBe(`>=${OLDEST_KIRANA}`)
  })

  it("does not start after the release this repository builds with", () => {
    const own = parts(workspace.workspaces.catalog["@kirana-style/core"]!)
    const oldest = parts(OLDEST_KIRANA)
    const at = oldest.findIndex((part, index) => part !== own[index])
    expect(at === -1 || oldest[at]! < own[at]!).toBe(true)
  })
})
