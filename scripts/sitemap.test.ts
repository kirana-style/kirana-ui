import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { describe, expect, it, onTestFinished } from "vite-plus/test"

import { SITE } from "../packages/create/src/site"
import { addressOf, canonicalOf, docsAddresses, writeSitemap } from "./sitemap"

/** A folder for this test alone. */
function folderFor(name: string) {
  const folder = mkdtempSync(join(tmpdir(), `kirana-ui-${name}-`))
  onTestFinished(() => rmSync(folder, { recursive: true, force: true }))
  return folder
}

/** A built site of these files, by their canonical link's path. */
function built(files: Record<string, string | undefined>) {
  const folder = folderFor("sitemap")
  for (const [file, canonical] of Object.entries(files)) {
    mkdirSync(join(folder, file, ".."), { recursive: true })
    const link = canonical
      ? `<link rel="canonical" href="${SITE}${canonical}"/>`
      : ""
    writeFileSync(join(folder, file), `<html><head>${link}</head></html>`)
  }
  return folder
}

describe("sitemap", () => {
  it("lists every page by its address, and no preview", () => {
    expect(addressOf("index.html")).toBe("/")
    expect(addressOf("docs/cli.html")).toBe("/docs/cli")
    const folder = built({
      "index.html": "/",
      "docs/cli.html": "/docs/cli",
      "blocks.html": "/blocks",
      "blocks/index.html": "/blocks",
      "preview/react/base/button-demo.html": undefined,
    })
    expect(writeSitemap(folder)).toBe(3)
    const text = readFileSync(join(folder, "sitemap.xml"), "utf8")
    expect(text).toContain(`<loc>${SITE}/</loc>`)
    expect(text).toContain(`<loc>${SITE}/docs/cli</loc>`)
    expect(text).not.toContain("preview")
  })

  it("fails on a docs page that is not a file", () => {
    const documents = folderFor("documents")
    mkdirSync(join(documents, "components/vue/ark"), { recursive: true })
    for (const file of ["index", "cli", "components/vue/ark/button"])
      writeFileSync(join(documents, `${file}.json`), "{}")
    const docs = docsAddresses(documents)
    expect(docs.sort()).toEqual([
      "/docs",
      "/docs/cli",
      "/docs/components/vue/ark/button",
    ])
    const files = { "docs.html": "/docs", "docs/cli.html": "/docs/cli" }
    expect(() => writeSitemap(built(files), docs)).toThrow(
      "1 docs pages the build wrote no file for:\n  /docs/components/vue/ark/button"
    )
    const button = "/docs/components/vue/ark/button"
    const whole = built({ ...files, [`${button.slice(1)}.html`]: button })
    expect(writeSitemap(whole, docs)).toBe(3)
  })

  it("fails on a page with no canonical link, or with another's", () => {
    expect(canonicalOf('<link href="/a" rel="canonical">')).toBe("/a")
    expect(() => writeSitemap(built({ "blocks.html": undefined }))).toThrow(
      "/blocks: none"
    )
    expect(() => writeSitemap(built({ "blocks.html": "/charts" }))).toThrow(
      `/blocks: ${SITE}/charts`
    )
  })
})
