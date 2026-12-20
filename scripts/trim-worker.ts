/**
 * The `ui` Worker without what only its build uses, run by the `build:site` task after `vp build`.
 *
 * The build prerenders every page with the Worker's own code, so its bundle holds every docs page's
 * document (`apps/site/src/lib/documents.ts`: a chunk per page, or per component for the pages of
 * its frameworks and bases), most of the Worker's size. Deployed, the Worker never draws a docs
 * page: Cloudflare serves a path's static file before the Worker runs, and every docs page is one
 * (`docsPages` in the site's config; `scripts/sitemap.ts` fails a build that misses one). What
 * reaches the Worker is a URL the variants of a component share, which redirects, and a path with
 * no page, which is not found: neither loads a document. So each document chunk becomes a module
 * that throws, and the files no module names (the fonts and stylesheets the build emits beside the
 * code; a page loads its own from the static files) are emptied. A Worker may be 64 MiB.
 *
 * Every file is rewritten, none removed: the task's cache replays the files the build wrote, and
 * a removed one would come back.
 *
 * Fails when the documents' module is not found, or when a document chunk is named anywhere but
 * there: the build has changed, and what this leaves out must be looked at again.
 *
 *   bun scripts/trim-worker.ts
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { basename, join } from "node:path"

import { siteWorker } from "../packages/vite-config/site-output.js"

/** What a document chunk becomes: importing it fails, where drawing a docs page would. */
const STUB =
  'throw new Error("A docs page is a static file: the ui Worker does not draw it (scripts/trim-worker.ts).")\n'

const files = (dir: string): string[] =>
  readdirSync(dir)
    .sort()
    .flatMap((name) => {
      const path = join(dir, name)
      return statSync(path).isDirectory() ? files(path) : [path]
    })

const all = files(siteWorker)
const mib = (paths: string[]) =>
  paths.reduce((total, path) => total + statSync(path).size, 0) / 1024 / 1024
const before = mib(all)

const code = all.filter((path) => path.endsWith(".js"))
const source = new Map(code.map((path) => [path, readFileSync(path, "utf8")]))

// The module `lib/documents.ts` builds into: its map imports each document's chunk on demand.
const documents = code.filter((path) =>
  /^documents-[\w-]+\.js$/.test(basename(path))
)
if (documents.length !== 1)
  throw new Error(
    `trim-worker: ${documents.length} documents modules in ${siteWorker}, where there should be one`
  )
const [documentsModule] = documents as [string]
const chunks = [
  ...new Set(
    [
      ...source
        .get(documentsModule)!
        .matchAll(/import\(\s*[`"']\.\/([\w.-]+\.js)[`"']\s*\)/g),
    ].map((match) => match[1]!)
  ),
].map((name) => join(documentsModule, "..", name))
if (chunks.length === 0)
  throw new Error(`trim-worker: ${documentsModule} imports no document`)

for (const chunk of chunks) {
  const name = basename(chunk)
  const elsewhere = code.filter(
    (path) =>
      path !== documentsModule &&
      path !== chunk &&
      source.get(path)!.includes(name)
  )
  if (elsewhere.length > 0)
    throw new Error(
      `trim-worker: the document chunk ${name} is named by ${elsewhere.join(", ")} too`
    )
}

const stubbed = chunks.filter((chunk) => source.get(chunk) !== STUB)
const bytes = mib(stubbed)
for (const chunk of stubbed) writeFileSync(chunk, STUB)

// The fonts and stylesheets the build emits beside the code, which no module names.
const named = [...source.values()]
const unused = all.filter(
  (path) =>
    !path.endsWith(".js") &&
    statSync(path).size > 0 &&
    !named.some((text) => text.includes(basename(path)))
)
const unusedBytes = mib(unused)
for (const path of unused) writeFileSync(path, "")

const after = mib(files(siteWorker))
console.log(
  `trim-worker: ${stubbed.length} document chunks stubbed (${bytes.toFixed(1)} MiB), ${unused.length} unnamed files emptied (${unusedBytes.toFixed(1)} MiB); the Worker ${before.toFixed(1)} → ${after.toFixed(1)} MiB of 64`
)
