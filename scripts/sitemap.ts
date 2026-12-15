/**
 * `/sitemap.xml`: the pages the site's build wrote, every HTML file of its static files but the
 * previews, which are components on a bare page and say `noindex` (`apps/site/public/_headers`); and
 * the docs' other pages, which the Worker draws when they are asked for (every framework's but
 * React's: files for them all are past the number a Worker may hold), from the content's manifest.
 *
 * Each page that is a file is read for its canonical link, which must be its own address: one without,
 * or with another's, fails the build, since a search engine would leave it out or take it for a copy.
 * The others are the same route's (`routes/docs.$.tsx`).
 *
 * Run with the site's `_redirects` (`scripts/redirects.ts`), by the `build` task after every app.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { SITE } from "../packages/create/src/site"

/** A page's address from its file: `docs/cli.html` is `/docs/cli`, `index.html` is `/`. */
export function addressOf(file: string): string {
  const path = file
    .replaceAll("\\", "/")
    .replace(/\.(?:html|json)$/, "")
    .replace(/(^|\/)index$/, "")
  return `/${path}`
}

/** The canonical link a page gives. */
export function canonicalOf(html: string): string | undefined {
  const link = /<link\b[^>]*\brel="canonical"[^>]*>/.exec(html)?.[0]
  return link && /\bhref="([^"]*)"/.exec(link)?.[1]
}

export function sitemap(addresses: readonly string[]): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...addresses.map((address) => `  <url><loc>${SITE}${address}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n")
}

const filesOf = (folder: string, extension: string) =>
  readdirSync(folder, { recursive: true, encoding: "utf8" }).filter((file) =>
    file.endsWith(extension)
  )

/** Every docs page's address, from the documents the content task wrote (`generated/pages`). */
export const docsAddresses = (documents: string) =>
  filesOf(documents, ".json").map((file) =>
    addressOf(`docs/${file}`).replace(/\/$/, "")
  )

/** Writes the file beside the pages, the `docs` with them, and says how many it lists. */
export function writeSitemap(
  folder: string,
  docs: readonly string[] = []
): number {
  const pages = filesOf(folder, ".html").filter(
    (file) => !file.startsWith("preview")
  )
  const wrong = pages.flatMap((file) => {
    const address = addressOf(file)
    const canonical = canonicalOf(readFileSync(join(folder, file), "utf8"))
    return canonical === `${SITE}${address}`
      ? []
      : [`  ${address}: ${canonical ?? "none"}`]
  })
  if (wrong.length > 0)
    throw new Error(
      `sitemap: ${wrong.length} pages whose canonical link is not their own address:\n${wrong.slice(0, 20).join("\n")}`
    )
  const all = [...new Set([...pages.map(addressOf), ...docs])].sort()
  writeFileSync(join(folder, "sitemap.xml"), sitemap(all))
  return all.length
}
