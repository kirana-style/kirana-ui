import { readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vite-plus/test"

import { counted, joined, LIMITS, siteRules } from "./redirects"

const SITE = [
  "# Each non-React preview is one page.",
  "/preview/vue/ark/* /preview/vue/ 200",
  "/preview/svelte/ark/* /preview/svelte/ 200",
].join("\n")
const REWRITES = [
  "/preview/react/aria/alert-basic /preview/react/base/alert-basic 200",
  "/preview/react/aria/alert-demo /preview/react/base/alert-demo 200",
]

describe("the site's _redirects", () => {
  it("counts a rule after the first dynamic one as dynamic, as Cloudflare does", () => {
    expect(counted("/a /b 200\n/c /d 200")).toEqual({ static: 2, dynamic: 0 })
    expect(counted("/a/* /b 200\n/c /d 200")).toEqual({ static: 0, dynamic: 2 })
    expect(counted("/c /d 200\n/a/:id /b 200\n/e /f 200")).toEqual({
      static: 1,
      dynamic: 2,
    })
    // A colon in a target is not a placeholder: only the source is read.
    expect(counted("/out https://example.com/ 301")).toEqual({
      static: 1,
      dynamic: 0,
    })
  })

  it("writes the rewrites before the site's splats, so each stays a static rule", () => {
    const text = joined(SITE, REWRITES)
    expect(counted(text)).toEqual({ static: 2, dynamic: 2 })
    expect(text.indexOf(REWRITES[0]!)).toBeLessThan(
      text.indexOf("/preview/vue/ark/*")
    )
    // The other way round, every rewrite would count against the dynamic limit.
    expect(counted(`${SITE}\n${REWRITES.join("\n")}`)).toEqual({
      static: 0,
      dynamic: 4,
    })
  })

  it("replaces its section on a second run, wherever an earlier run wrote it", () => {
    const once = joined(SITE, REWRITES)
    expect(joined(once, REWRITES)).toBe(once)
    expect(siteRules(once)).toBe(SITE)
    // The section an earlier version of the script wrote after the site's rules.
    const before = `${SITE}\n\n# React preview pages the same as another base's, served from that page (apps/preview-react, at build)\n${REWRITES.join("\n")}\n`
    expect(joined(before, REWRITES)).toBe(once)
    expect(joined(once, [])).toBe(`${SITE}\n`)
  })

  it("keeps the site's own rules within the dynamic limit with room for the rewrites", () => {
    const site = readFileSync(
      join(import.meta.dirname, "../apps/site/public/_redirects"),
      "utf8"
    )
    const { dynamic } = counted(site)
    expect(dynamic).toBeGreaterThan(0)
    expect(dynamic).toBeLessThanOrEqual(LIMITS.dynamic)
    // Nothing the site redirects by hand is a React preview page, so the two sets never meet and
    // the rewrites may come first.
    expect(site).not.toMatch(/^\/preview\/react\//m)
  })
})
