/**
 * The site's `_redirects` with the React preview's rewrites: `apps/preview-react` leaves out a page
 * byte for byte the same as another base's for the item, and lists a rewrite for each
 * (`apps/preview-react/dist/rewrites`). They join the rules the site's build copied from
 * `apps/site/public/_redirects` into its static files (`siteStatic`), as one section before them,
 * replaced on each run.
 *
 * The rewrites go first because of how Cloudflare reads the file: a rule is static only until the
 * first rule with a splat or a placeholder, and every rule after that one counts as dynamic, of
 * which a file may hold 100. The site's own rules are splats; written before the rewrites, they
 * would make every rewrite a dynamic rule, and the upload is refused. The two sets never match the
 * same path, so their order changes nothing a reader sees.
 *
 * Run by the `build` task after every app, never cached: the site's build and the React preview's
 * are cached apart, and either may replay, so the file is put together after both. Fails when a
 * rewrite's page is missing, or when the rules pass Cloudflare's limits for `_redirects` (2,000
 * static, 100 dynamic).
 *
 * Last, the site's sitemap, from the pages the build has left, the docs' manifest saying which must be there (`sitemap.ts`).
 *
 *   bun scripts/redirects.ts
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { siteStatic } from "../packages/vite-config/site-output.js"
import { docsAddresses, writeSitemap } from "./sitemap"

const SECTION =
  "# React preview pages the same as another base's, served from that page (apps/preview-react, at build)"
const SECTION_END = "# The site's own rules (apps/site/public/_redirects)"

/** Cloudflare's limits for a `_redirects` file. */
export const LIMITS = { static: 2000, dynamic: 100 }

/** The rules of a `_redirects` file: its lines but the blank ones and the comments. */
const rulesOf = (text: string) =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))

/**
 * How Cloudflare counts a file's rules, in the file's order: a source with a splat or a placeholder
 * is dynamic, and so is every rule after the first such one, whatever its source.
 */
export function counted(text: string): { static: number; dynamic: number } {
  const counts = { static: 0, dynamic: 0 }
  for (const rule of rulesOf(text)) {
    if (counts.dynamic > 0 || /[*:]/.test(rule.split(/\s+/)[0]!))
      counts.dynamic += 1
    else counts.static += 1
  }
  return counts
}

/** The site's own rules, without the section an earlier run wrote, before or after them. */
export function siteRules(file: string): string {
  const start = file.indexOf(SECTION)
  if (start === -1) return file.trim()
  const end = file.indexOf(SECTION_END, start)
  return (
    end === -1
      ? file.slice(0, start)
      : file.slice(0, start) + file.slice(end + SECTION_END.length)
  ).trim()
}

/** The file to write: the rewrites, static rules all, then the site's own. */
export function joined(file: string, rewrites: readonly string[]): string {
  const site = siteRules(file)
  return rewrites.length
    ? `${SECTION}\n${rewrites.join("\n")}\n\n${SECTION_END}\n${site}\n`
    : `${site}\n`
}

if (import.meta.main) {
  const ROOT = join(import.meta.dirname, "..")
  const FILE = join(siteStatic, "_redirects")
  const REWRITES = join(ROOT, "apps/preview-react/dist/rewrites")

  if (!existsSync(FILE)) {
    console.error(`redirects: no ${FILE}; build the site first`)
    process.exit(1)
  }

  const rewrites = existsSync(REWRITES)
    ? readFileSync(REWRITES, "utf8").split("\n").filter(Boolean)
    : []
  for (const rule of rewrites) {
    const target = rule.split(/\s+/)[1]!
    if (!existsSync(join(siteStatic, `${target}.html`)))
      throw new Error(
        `redirects: ${rule} serves ${target}.html, which the build has not written`
      )
  }

  const text = joined(readFileSync(FILE, "utf8"), rewrites)
  const counts = counted(text)
  for (const kind of ["static", "dynamic"] as const)
    if (counts[kind] > LIMITS[kind])
      throw new Error(
        `redirects: ${counts[kind]} ${kind} rules as Cloudflare counts them, past its ${LIMITS[kind]}`
      )

  writeFileSync(FILE, text)
  console.log(
    `redirects: ${counts.static} static and ${counts.dynamic} dynamic rules (${rewrites.length} rewrites of React preview pages)`
  )
  const docs = docsAddresses(join(ROOT, "apps/site/src/generated/pages"))
  console.log(`sitemap: ${writeSitemap(siteStatic, docs)} pages`)
}
