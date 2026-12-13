/**
 * The site's `_redirects` with the React preview's rewrites: `apps/preview-react` leaves out a page
 * byte for byte the same as another base's for the item, and lists a rewrite for each
 * (`apps/preview-react/dist/rewrites`). They join the rules the site's build copied from
 * `apps/site/public/_redirects` into its static files (`siteStatic`), as one section at the end,
 * replaced on each run.
 *
 * Run by the `build` task after every app, never cached: the site's build and the React preview's
 * are cached apart, and either may replay, so the file is put together after both. Fails when a
 * rewrite's page is missing, or when the rules pass Cloudflare's limits for `_redirects` (2,000
 * static, 100 dynamic).
 *
 *   bun scripts/redirects.ts
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { siteStatic } from "../packages/vite-config/site-output.js"

const ROOT = join(import.meta.dirname, "..")
const CLIENT = siteStatic
const FILE = join(CLIENT, "_redirects")
const REWRITES = join(ROOT, "apps/preview-react/dist/rewrites")
const SECTION =
  "# React preview pages the same as another base's, served from that page (apps/preview-react, at build)"

/** Cloudflare's limits for a `_redirects` file. */
const LIMITS = { static: 2000, dynamic: 100 }

if (!existsSync(FILE)) {
  console.error(`redirects: no ${FILE}; build the site first`)
  process.exit(1)
}

const own = readFileSync(FILE, "utf8")
const at = own.indexOf(SECTION)
const site = (at === -1 ? own : own.slice(0, at)).trimEnd()
const rewrites = existsSync(REWRITES)
  ? readFileSync(REWRITES, "utf8").split("\n").filter(Boolean)
  : []

for (const rule of rewrites) {
  const target = rule.split(/\s+/)[1]!
  if (!existsSync(join(CLIENT, `${target}.html`)))
    throw new Error(
      `redirects: ${rule} serves ${target}.html, which the build has not written`
    )
}

const rules = [...site.split("\n"), ...rewrites]
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
// A source with a splat or a placeholder is a dynamic rule; the rest are static.
const dynamic = rules.filter((rule) =>
  /[*:]/.test(rule.split(/\s+/)[0]!)
).length
const counts = { static: rules.length - dynamic, dynamic }
for (const kind of ["static", "dynamic"] as const)
  if (counts[kind] > LIMITS[kind])
    throw new Error(
      `redirects: ${counts[kind]} ${kind} rules, past Cloudflare's ${LIMITS[kind]}`
    )

writeFileSync(
  FILE,
  rewrites.length
    ? `${site}\n\n${SECTION}\n${rewrites.join("\n")}\n`
    : `${site}\n`
)
console.log(
  `redirects: ${counts.static} static and ${counts.dynamic} dynamic rules (${rewrites.length} rewrites of React preview pages)`
)
