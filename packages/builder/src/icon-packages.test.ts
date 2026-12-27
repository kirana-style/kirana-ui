import { readFileSync } from "node:fs"
import { join } from "node:path"

import { inlineNames, resolveIcons } from "@kirana-style/registry"
import type { Framework, IconLibrary, InlineIcon } from "@kirana-style/registry"
import { expect, it } from "vite-plus/test"

import { ICON_LIBRARIES } from "../../../registry/core/config"

const PAGE = join(
  import.meta.dirname,
  "..",
  "..",
  "..",
  "apps/site/content/docs/design-system/icons.md"
)

/** The libraries by the names the page's rows give them. */
const TITLES: Record<string, IconLibrary> = {
  Lucide: "lucide",
  Hugeicons: "hugeicons",
  Tabler: "tabler",
  Phosphor: "phosphor",
  "Remix Icon": "remixicon",
}

const NAMES =
  'lucide="ChevronDownIcon" tabler="IconSelector" hugeicons="UnfoldMoreIcon" phosphor="CaretDownIcon" remixicon="RiArrowDownSLine"'
const JSX = `import { IconPlaceholder } from "@/registry/ui/icon-placeholder"\n\nexport const A = () => <IconPlaceholder ${NAMES} />\n`

/** A file with one placeholder, as each framework the page names writes it, and whether it is Solid 2. */
const FRAMEWORKS: Record<
  string,
  { framework: Framework; solid2: boolean; content: string }
> = {
  React: { framework: "react", solid2: false, content: JSX },
  Vue: {
    framework: "vue",
    solid2: false,
    content: `<script setup lang="ts">\nimport IconPlaceholder from "@/registry/lib/kirana/icons/IconPlaceholder.vue"\n</script>\n\n<template>\n  <IconPlaceholder ${NAMES} />\n</template>\n`,
  },
  Svelte: {
    framework: "svelte",
    solid2: false,
    content: `<script lang="ts">\n  import IconPlaceholder from "@/registry/lib/kirana/icons/IconPlaceholder.svelte"\n</script>\n\n<IconPlaceholder ${NAMES} />\n`,
  },
  "Solid 1": { framework: "solid", solid2: false, content: JSX },
  "Solid 2": { framework: "solid", solid2: true, content: JSX },
  Angular: {
    framework: "angular",
    solid2: false,
    content: `import { Component } from "@angular/core"\nimport { IconPlaceholder } from "@/registry/lib/kirana/icons/angular"\n\n@Component({\n  selector: "a",\n  imports: [IconPlaceholder],\n  template: \`<svg iconPlaceholder ${NAMES}></svg>\`,\n})\nexport class A {}\n`,
  },
}

/**
 * The page's Packages table: each library's frameworks that have a package, and their packages
 * (`each with` adds a package to every framework of the row). A framework the row leaves out is
 * inline.
 */
function table(): Record<string, Record<string, string[]>> {
  const page = readFileSync(PAGE, "utf8")
  const section = page.split(/^## Packages$/m)[1]?.split(/^## /m)[0] ?? ""
  const names = (text: string) =>
    [...text.matchAll(/`([^`]+)`/g)].map((found) => found[1]!)
  const framework = new RegExp(
    `(${Object.keys(FRAMEWORKS).join("|")}) ((?:\`[^\`]+\`(?: and )?)+)`,
    "g"
  )
  const rows = section
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .slice(2)
    .map((line) =>
      line
        .slice(1, -1)
        .split("|")
        .map((cell) => cell.trim())
    )
  return Object.fromEntries(
    rows.map(([title = "", cell = ""]) => {
      const [each = cell, shared = ""] = cell.split(/,? each with /)
      return [
        TITLES[title]!,
        Object.fromEntries(
          [...each.matchAll(framework)].map((found) => [
            found[1]!,
            [...names(found[2]!), ...names(shared)],
          ])
        ),
      ]
    })
  )
}

/** The packages `kirana-style ui add` installs with the placeholder, as it reads icons for it. */
function installed(row: string, library: IconLibrary): string[] {
  const { framework, solid2, content } = FRAMEWORKS[row]!
  // As `ui add` reads them, the package whose exports it checks (`@lucide/angular`) taken to have
  // every icon the placeholder names.
  const packaged = new Set(
    [...NAMES.matchAll(/="(\w+)"/g)].map((found) => found[1]!)
  )
  const inline = new Map<string, InlineIcon>(
    inlineNames(content, framework, library, solid2, packaged).map((name) => [
      name,
      { attributes: [["viewBox", "0 0 24 24"]], inner: "<path d='M0 0' />" },
    ])
  )
  return resolveIcons("a", content, framework, library, inline, solid2).packages
}

it("the icons page names every library's packages as kirana-style ui installs them", () => {
  const expected = Object.fromEntries(
    ICON_LIBRARIES.map((library) => [
      library,
      Object.fromEntries(
        Object.keys(FRAMEWORKS)
          .map((framework) => [framework, installed(framework, library)])
          .filter(([, packages]) => packages!.length > 0)
      ),
    ])
  )
  expect(table()).toEqual(expected)
})
