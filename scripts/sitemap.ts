/**
 * `/sitemap.xml`: the pages the site's build wrote, every HTML file of its static files but the
 * previews, which are components on a bare page and say `noindex` (`apps/site/public/_headers`).
 *
 * Each page is read for its canonical link, which must be its own address: a page without one, or
 * with another's, fails the build, since a search engine would leave it out or take it for a copy.
 * So does a docs page that is not a file: the Worker would draw it on each request, which takes more
 * processing than Cloudflare's free plan allows when several readers come at once
 * (`docsPages` in `apps/site/vite.config.ts`).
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

/** Writes the file beside the pages, every one of the `docs` among them, and says how many it lists. */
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
  // Once each: a layout's page is written twice, `blocks.html` and `blocks/index.html`.
  const addresses = [...new Set(pages.map(addressOf))].sort()
  const files = new Set(addresses)
  const missing = docs.filter((address) => !files.has(address))
  if (missing.length > 0)
    throw new Error(
      `sitemap: ${missing.length} docs pages the build wrote no file for:\n${missing
        .slice(0, 20)
        .map((address) => `  ${address}`)
        .join("\n")}`
    )
  writeFileSync(join(folder, "sitemap.xml"), sitemap(addresses))
  return addresses.length
}
