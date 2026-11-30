import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"

import { expect, it } from "vite-plus/test"

const ROOT = join(import.meta.dirname, "..", "..", "..", "registry")
const LIBRARIES = "lucide|tabler|hugeicons|phosphor|remixicon"

/** Every source file a placeholder may sit in, every framework's. */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name: string) => {
    const path = join(dir, name)
    if (name === "node_modules" || name === "icons") return []
    if (statSync(path).isDirectory()) return sources(path)
    return /\.(tsx?|vue|svelte)$/.test(name) ? [path] : []
  })
}

/** Whether `source` imports or declares `name` itself. */
function declares(source: string, name: string): boolean {
  return new RegExp(
    `import\\s+${name}\\b|import\\s*(?:type\\s*)?\\{[^}]*\\b${name}\\b[^}]*\\}|(?:function|const|class)\\s+${name}\\b`
  ).test(source)
}

// Installing replaces a placeholder with the chosen library's icon, imported by the name the
// placeholder gives: a file that declares that name too would then hold it twice.
it("no file declares a name one of its placeholders installs", () => {
  const clashes: string[] = []
  for (const file of sources(ROOT)) {
    const source = readFileSync(file, "utf8")
    if (!source.includes("IconPlaceholder")) continue
    const names = new Set(
      [
        ...source.matchAll(
          new RegExp(`(?<![:\\w-])(?:${LIBRARIES})="([A-Za-z0-9]+)"`, "g")
        ),
      ].map((match) => match[1]!)
    )
    for (const name of names)
      if (declares(source, name))
        clashes.push(`${relative(ROOT, file)}: ${name}`)
  }
  expect(clashes).toEqual([])
})
