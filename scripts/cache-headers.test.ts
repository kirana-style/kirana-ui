import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { expect, it } from "vite-plus/test"

const ROOT = join(import.meta.dirname, "..")
const APPS = readdirSync(join(ROOT, "apps"))
const HEADERS = readFileSync(join(ROOT, "apps/site/public/_headers"), "utf8")

/** The paths a year's cache is given to, as `_headers` lists them. */
const cached = HEADERS.split("\n")
  .map((line, index, lines) =>
    line.startsWith("/") && (lines[index + 1] ?? "").includes("immutable")
      ? line
      : ""
  )
  .filter(Boolean)

it("keeps a year only what a build names after its content", () => {
  expect(cached).toEqual(["/assets/*", "/preview/:framework/assets/*"])
})

it("has no file a build would copy under those paths as it is", () => {
  // Vite writes what it builds into `assets/`, each name with its content's hash. A file in an
  // app's `public/assets` would be copied beside them under a name that outlives a change.
  const copied = APPS.filter((app) =>
    existsSync(join(ROOT, "apps", app, "public/assets"))
  )
  expect(copied).toEqual([])
})

it("leaves the builds' file names to Vite, which hashes them", () => {
  const configs = [
    ...APPS.map((app) => join(ROOT, "apps", app, "vite.config.ts")),
    ...readdirSync(join(ROOT, "packages/vite-config"))
      .filter((name) => name.endsWith(".js"))
      .map((name) => join(ROOT, "packages/vite-config", name)),
  ].filter((file) => existsSync(file))
  const named = configs.filter((file) =>
    /\b(?:entry|chunk|asset)FileNames\b|\bassetsDir\b/.test(
      readFileSync(file, "utf8")
    )
  )
  expect(named).toEqual([])
})

it("serves a template's archive as a gzip archive", () => {
  // `scripts/templates.ts` writes each skeleton as `r/templates/<id>.tgz`, an extension no type is
  // guessed for; the index beside them is JSON and keeps its own.
  expect(HEADERS).toMatch(
    /^\/r\/templates\/\*\.tgz\n {2}Content-Type: application\/gzip$/m
  )
})
