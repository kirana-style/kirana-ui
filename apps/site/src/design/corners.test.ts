/**
 * The site and its docs frame follow the radius a reader chooses in the customizer, so no corner of
 * theirs is a length written out: each is a radius token of the registry's, or `corner(rem)` or
 * `pill` from `kit/bloom.ts`, which draw the same corner in the default design.
 */
import { readFileSync, readdirSync } from "node:fs"
import { join, relative } from "node:path"

import { describe, expect, it } from "vite-plus/test"

const ROOT = join(import.meta.dirname, "..", "..", "..", "..")
const FOLDERS = ["apps/site/src", "packages/shell/src"]
/** Text shown to a reader, not a style of the site's. */
const SHOWN = ["apps/site/src/components/typeset/fixtures.ts"]

/** A corner property and its value, across lines when it is an object of conditions. */
const CORNER = /border(?:\w+)?Radius: (?:\{[^}]*\}|[^,\n]+)/g
/** A length written out; a dot's `50%` and `9999px` are round in every design. */
const LENGTH = /["`](?:[\d.]+(?:rem|px)\s*)+["`]/

const fixed = (source: string) =>
  [...source.matchAll(CORNER)]
    .map(([corner]) => corner)
    .filter((corner) => LENGTH.test(corner.replaceAll('"9999px"', "")))

describe("the site's corners", () => {
  it("finds a length written out, and leaves a token and a dot", () => {
    expect(fixed('borderRadius: "1.25rem",')).toHaveLength(1)
    expect(
      fixed('borderRadius: {\n  base: corner(1),\n  [md]: "1.5rem",\n}')
    ).toHaveLength(1)
    expect(fixed('borderEndStartRadius: "0.5rem",')).toHaveLength(1)
    expect(fixed("borderRadius: corner(1.25),")).toEqual([])
    expect(fixed("borderRadius: radius.lg,")).toEqual([])
    expect(fixed('borderRadius: "9999px",')).toEqual([])
  })

  it("follow the design's radius", () => {
    const found = FOLDERS.flatMap((folder) =>
      readdirSync(join(ROOT, folder), { recursive: true, encoding: "utf8" })
        .filter(
          (file) => /\.tsx?$/.test(file) && !/generated|\.test\./.test(file)
        )
        .map((file) => relative(ROOT, join(ROOT, folder, file)))
        .filter((file) => !SHOWN.includes(file))
        .flatMap((file) =>
          fixed(readFileSync(join(ROOT, file), "utf8")).map(
            (corner) => `${file}: ${corner}`
          )
        )
    )
    expect(found).toEqual([])
  })
})
