/**
 * Regenerates the docs content: `bun run generate:content`. The engine is `@kirana-docs/core`;
 * this file only says where the site's content lives and how its `llms.txt` introduces it. The
 * output is not committed: `predev`, `prebuild` and the workspace's `content` task write it.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs"

import { DOCS_FIELDS, readFrontmatter } from "@kirana-docs/core/frontmatter"
import { generate } from "@kirana-docs/core/generate"
import { narrow } from "@kirana-docs/core/variants"
// The site's address, one constant: the Worker's until the domain is attached.
import { SITE } from "@workspace/create/catalog.ts"

// The primitives' pages, from the installed `@kirana-ui/*` packages: written before the content
// is read.
import "./generate-primitives.ts"

import { VARIANTS, defaultOf } from "../src/lib/variants.ts"
import { describeEmpty, missingSections } from "../src/lib/empty-sections.ts"
import { inFramework } from "../src/lib/framework-code.ts"
import type { Framework } from "../src/lib/framework-code.ts"
import { describeGaps, previewGaps } from "../src/lib/preview-bases.ts"
import { partsOf } from "../src/lib/registry-parts.ts"
import { RUNTIMES, runtimePackages } from "@workspace/docs-ui/runtime.ts"

import { FRAMEWORK_BASES, ITEMS } from "../../../packages/builder/src/items.ts"

import {
  loadStyleConditions,
  plainStyleConditions,
  withStyleConditions,
} from "./style-conditions-data.ts"

/** Each component's conditional properties, per framework and base (`style-conditions.ts`). */
const STYLE_CONDITIONS = loadStyleConditions()

/** The variant an embed that names no combination is shown on: the one a reader who has chosen nothing is. */
const DEFAULT_VARIANT = defaultOf(VARIANTS.map(({ id }) => id))!

/** Whether shadcn/ui's export has the variant: React's, on every base. */
const shadcnExport = (variant: string) => variant.startsWith("react/")

/**
 * Pages that are guides to building a component from others, as upstream's: no item of their own,
 * so they take the variants of the one they build on.
 */
const BUILT_ON: Record<string, string> = {
  "data-table": "table",
  "date-picker": "calendar",
}

/**
 * Pages of demos alone, as upstream's Typography: no item of their own, so they go where every demo
 * they preview is, as a pattern does.
 */
const DEMOS_ONLY = new Set(["typography"])

/**
 * The variants a component's markup exists in, by the registry's items: a page documents exactly
 * those (`checkVariants`).
 */
function markupOf(name: string): string[] | undefined {
  if (DEMOS_ONLY.has(name)) return patternMarkup("components", name)
  const item = ITEMS.find((entry) => entry.name === (BUILT_ON[name] ?? name))
  if (!item) return undefined
  return FRAMEWORK_BASES.filter(
    (entry) =>
      item.files({ ...entry, id: `${entry.bases}-nova`, style: "nova" }) &&
      // A guide built on a component (`BUILT_ON`) goes where every demo it previews is.
      (!BUILT_ON[name] || hasDemos(`components/${name}`, entry.bases, true))
  ).map((entry) => `${entry.framework}/${entry.base}`)
}

/** Each framework's examples' extension. */
const EXTENSION: Record<string, string> = {
  react: ".tsx",
  solid: ".tsx",
  vue: ".vue",
  svelte: ".svelte",
  angular: ".ts",
}

/** Whether a variant's examples have the item (`vue/ark`: `registry/bases/vue-ark/examples/`). */
function hasExample(item: string, variant: string) {
  const bases = variant.replace("/", "-")
  return existsSync(
    new URL(
      `../../../registry/bases/${bases}/examples/${item}${EXTENSION[bases.split("-")[0]!]}`,
      import.meta.url
    )
  )
}

/**
 * Every preview of a variant source lists the variants that have its example (`preview-bases.ts`):
 * a list that falls behind the registry drops the preview from those variants' pages.
 */
function checkPreviews(href: string, variants: readonly string[]) {
  const page = href.slice("/docs/".length)
  const source = readFileSync(
    new URL(`../content/docs/${page}.md`, import.meta.url),
    "utf8"
  )
  return describeGaps(
    previewGaps(source, {
      variants,
      labels: new Map(VARIANTS.map((variant) => [variant.label, variant.id])),
      hasExample,
      overridden: (variant) =>
        existsSync(
          new URL(
            `../content/docs/${page}/${variant.replace("/", "-")}.md`,
            import.meta.url
          )
        ),
    })
  )
}

/**
 * Every heading of a variant source has something under it on each variant's page, its override's
 * when it has one, and the install command is there (`empty-sections.ts`).
 */
function checkSections(href: string, variants: readonly string[]) {
  const page = href.slice("/docs/".length)
  const source = new URL(`../content/docs/${page}.md`, import.meta.url)
  return describeEmpty(
    new Map(
      variants.map((variant) => {
        const own = new URL(
          `../content/docs/${page}/${variant.replace("/", "-")}.md`,
          import.meta.url
        )
        const text = readFileSync(existsSync(own) ? own : source, "utf8")
        return [variant, missingSections(text, narrow(text, variant, VARIANTS))]
      })
    )
  )
}

/**
 * Whether a base's examples hold every demo a page previews. With `listed`, a guide built on a
 * component: a preview whose combinations leave the base out (one framework and base's own
 * section) asks nothing of it.
 */
function hasDemos(page: string, bases: string, listed = false) {
  const text = readFileSync(
    new URL(`../content/docs/${page}.md`, import.meta.url),
    "utf8"
  )
  const extension = EXTENSION[bases.split("-")[0]!]
  const variant = bases.replace("-", "/")
  return [...text.matchAll(/::preview item="([^"]+)"([^>]*)-->/g)].every(
    ([, demo, rest]) => {
      const combinations = /combinations="([^"]+)"/.exec(rest ?? "")?.[1]
      if (listed && combinations && !combinations.split(",").includes(variant))
        return true
      return existsSync(
        new URL(
          `../../../registry/bases/${bases}/examples/${demo}${extension}`,
          import.meta.url
        )
      )
    }
  )
}

/**
 * The variants an AI Elements page or a Forms guide can have: the frameworks and bases with every
 * demo it previews, since a pattern or a form is a composition of components and has no item of
 * its own.
 */
function patternMarkup(section: string, name: string): string[] | undefined {
  if (
    !existsSync(
      new URL(`../content/docs/${section}/${name}.md`, import.meta.url)
    )
  )
    return undefined
  return FRAMEWORK_BASES.filter((entry) =>
    hasDemos(`${section}/${name}`, entry.bases)
  ).map((entry) => `${entry.framework}/${entry.base}`)
}

/** A page's frontmatter, read as the engine reads it. */
function frontmatter(file: URL) {
  const text = readFileSync(file, "utf8")
  const [, front = ""] = /^---\n([\s\S]*?)\n---\n/.exec(text) ?? []
  return readFrontmatter(front, file.pathname, DOCS_FIELDS).values
}

/** A section's pages but its index, in the nav's order (`content/docs/<section>/`). */
function sectionPages(section: string) {
  const folder = new URL(`../content/docs/${section}/`, import.meta.url)
  if (!existsSync(folder)) return []
  return readdirSync(folder)
    .filter((file) => file.endsWith(".md") && file !== "index.md")
    .map((file) => {
      const { title, description } = frontmatter(new URL(file, folder))
      return {
        title,
        description,
        href: `/docs/${section}/${file.slice(0, -3)}`,
      }
    })
    .sort((left, right) => left.title.localeCompare(right.title))
}

/** The component pages, by title, and whether each is new (`new: true`), for the list's twin. */
function componentPages() {
  const folder = new URL("../content/docs/components/", import.meta.url)
  return readdirSync(folder)
    .filter((file) => file.endsWith(".md") && file !== "index.md")
    .map((file) => {
      const front = frontmatter(new URL(file, folder))
      return {
        name: file.slice(0, -3),
        title: front.title,
        new: front.new === true,
      }
    })
    .sort((left, right) => left.title.localeCompare(right.title))
}

await generate({
  root: new URL("..", import.meta.url).pathname,
  typesImport: "@/lib/content",
  generatedBy: "scripts/generate-content.ts",
  regenerateCommand: "bun run generate:content",
  check: process.argv.includes("--check"),
  // The day each page last changed, from git: `updated.gen.ts`. A shallow clone has none to give, so
  // the deploy's checkout is a whole one (`.github/workflows/site.yml`).
  lastModified: true,
  // As a sentence names them: "With the AI SDK:" heads a block in a page's twin.
  runtimes: RUNTIMES.map(({ id, label }) => ({
    id,
    name: id === "ai-sdk" ? `the ${label}` : label,
  })),
  highlight: {
    commands: ["kirana-style", "kirana"],
    flags: [
      "dry-run",
      "yes",
      "install",
      "preset",
      "json",
      "html",
      "out",
      "minify",
      "format",
      "stats",
      "write",
      "report",
      "webpack",
      "force",
      "config-json",
    ],
  },
  variants: VARIANTS,
  defaultVariant: defaultOf,
  // A component's shared samples and its props, as each framework writes them, and its
  // conditional properties on that framework and base after its API reference.
  rewrite: (page, variant, href) => {
    const item = /^\/docs\/(?:components|utils)\/([^/]+)$/.exec(href)?.[1]
    if (!item) return page
    const own = inFramework(
      page,
      variant.split("/")[0] as Framework,
      partsOf(variant, item)
    )
    return href.startsWith("/docs/components/")
      ? withStyleConditions(own, STYLE_CONDITIONS[item]?.[variant])
      : own
  },
  checkVariants: (href, variants) => {
    const component = /^\/docs\/components\/([^/]+)$/.exec(href)?.[1]
    const pattern = /^\/docs\/(ai-elements|forms|utils)\/([^/]+)$/.exec(href)
    const markup = component
      ? markupOf(component)
      : pattern
        ? patternMarkup(pattern[1]!, pattern[2]!)
        : undefined
    if (!markup)
      return `${href} lists variants, but no registry item is named for it`
    const expected = VARIANTS.map((variant) => variant.id).filter((id) =>
      markup.includes(id)
    )
    return expected.join() === variants.join()
      ? (checkPreviews(href, variants) ?? checkSections(href, variants))
      : `its variants (${variants.join(", ")}) differ from the frameworks and bases its markup is in, in order (${expected.join(", ")})`
  },
  plain: {
    // The links between a component's frameworks: the twin's header names them instead.
    frameworks: () => "",
    // The components list, from the pages themselves, as the page draws it.
    "components-list": ({ variant }) =>
      componentPages()
        .filter((page) => variant !== "new" || page.new)
        .map((page) => `- [${page.title}](/docs/components/${page.name})`)
        .join("\n"),
    // A component's conditional properties, a table per part.
    "style-conditions": plainStyleConditions,
    // A component's props, as a table.
    props: ({ rows = "" }) => {
      const list = JSON.parse(decodeURIComponent(rows)) as string[][]
      const cell = (text: string) => text.replace(/[\\|]/g, "\\$&")
      return [
        "| Prop | Type | Default | Description |",
        "| --- | --- | --- | --- |",
        ...list.map(
          ([name, type, fallback, description]) =>
            `| \`${name}\` | \`${cell(type ?? "")}\` | ${fallback ? `\`${fallback}\`` : "–"} | ${cell(description ?? "")} |`
        ),
      ].join("\n")
    },
    // A component's parts, as they nest: an indented list.
    anatomy: ({ tree = "", rest = "" }) => {
      // `Label|note` is "Label (note)": split at the one bar a part's text has.
      const noted = (token: string) => {
        const [label = "", ...note] = token.split("|")
        return note.length ? `${label} (${note.join("|")})` : label
      }
      const lines: string[] = []
      let depth = 0
      for (const token of tree.split(/([[\],])/)) {
        if (token === "[") depth++
        else if (token === "]") depth--
        else if (token && token !== ",")
          lines.push(`${"  ".repeat(depth)}- ${noted(token)}`)
      }
      return rest
        ? `${lines.join("\n")}\n\nNot in this picture: ${rest.split(",").join(", ")}`
        : lines.join("\n")
    },
    // A section's pages as cards: each linked, with its description.
    "section-cards": ({ section }) =>
      sectionPages(section ?? "")
        .map((page) => `- [${page.title}](${page.href}): ${page.description}`)
        .join("\n"),
    // The Forms index's library picker: its guides as links.
    "forms-cards": () =>
      sectionPages("forms")
        .map((page) => `- [${page.title}](${page.href}): ${page.description}`)
        .join("\n"),
    // An illustration is its picture, with its caption.
    figure: ({ light, alt, caption }) =>
      `![${alt ?? ""}](${SITE}${light ?? ""})${caption ? `\n\n${caption}` : ""}`,
    // A demo's whole code is its registry document, every framework and base.
    "demo-source": ({ item, title, parts }) =>
      parts === "true"
        ? `[${item}'s parts](${SITE}/r/demos/${item}.parts.json)`
        : `[${title ?? item}](${SITE}/r/demos/${item}.json)`,
    // A language model reads the preview as a link to the page that draws the item.
    preview: ({ item, combinations }) =>
      `[Preview: ${item}](${SITE}/preview/${combinations?.split(",")[0] ?? DEFAULT_VARIANT}/${item})`,
    // The Installation section: the command, then where the manual steps' files are. A pattern
    // names the components it is built from, the first its own.
    installation: ({ name = "", combinations, runtimes }) => {
      const variant = combinations?.split(",")[0] ?? DEFAULT_VARIANT
      const names = name.split(/\s+/).filter(Boolean)
      const first = names[0] ?? name
      return [
        "```bash",
        `npx kirana-style ui add ${names.join(" ")}`,
        "```",
        ...(shadcnExport(variant)
          ? [
              "",
              "Or with shadcn/ui's CLI, from the registry's export:",
              "",
              "```bash",
              `npx shadcn@latest add ${names.map((each) => `@kirana/${each}`).join(" ")}`,
              "```",
            ]
          : []),
        "",
        `To install it by hand, copy its files from [${first}.json](/r/${first}.json), every framework and base in every style, into a project set up with \`kirana-style ui init\`.`,
        // An AI Elements pattern: the chat runtime's packages, each runtime's (the page's switch).
        ...(runtimes
          ? RUNTIMES.flatMap((runtime) => {
              const { packages, note } = runtimePackages(runtime.id, variant)
              return [
                "",
                `Then the chat runtime, with ${runtime.id === "ai-sdk" ? "the AI SDK" : runtime.label}:`,
                "",
                "```bash",
                `npm install ${packages}`,
                "```",
                ...(note ? ["", note] : []),
              ]
            })
          : []),
      ].join("\n")
    },
    // The code panel reads the item's registry document in the browser; the twin links to it, and
    // to the flattened file shadcn/ui's CLI installs, which a model can read whole.
    "component-code": ({ name, combinations }) => {
      const variant = combinations?.split(",")[0] ?? DEFAULT_VARIANT
      return [
        `- Every framework and base, every style: [${name}.json](/r/${name}.json)`,
        // shadcn/ui's CLI installs React only.
        ...(shadcnExport(variant)
          ? [
              `- Flattened for one combination, as shadcn/ui's CLI installs it: [${variant.replace("/", "-")}-nova/${name}.json](/r/shadcn/${variant.replace("/", "-")}-nova/${name}.json)`,
            ]
          : []),
      ].join("\n")
    },
  },
  site: {
    url: SITE,
    fullTitle: "Kirana UI documentation",
    llms: [
      "# Kirana UI",
      "",
      "> shadcn/ui's components, blocks and styles for React, Vue, Svelte, Solid and Angular, compiled",
      "> by Kirana and installed into your own project with `kirana-style ui`. Also Kirana Primitives",
      "> (`@kirana-ui/*`), the headless library, and its agent bridge.",
      "",
    ],
  },
})
