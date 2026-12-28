/**
 * The registry's pages against the same pages on shadcn/ui's own site, computed style for computed
 * style, with kirana-lab's harness in URL-pair mode (`docs/workflows.md`, "Against shadcn/ui's own
 * site"): upstream's examples and blocks the site ports, on Base UI and React Aria. A difference not
 * in `conformance/expected-differences.json` fails it.
 *
 *   bun scripts/conformance.ts --pages a,b [--styles nova,lyra|all] [--states] [--shard i/n] [--list]
 *   bun scripts/conformance.ts --changed [--since <ref>] [...]
 *   bun scripts/conformance.ts --all [...]
 *   bun scripts/conformance.ts --framework vue --pages a,b|--all [...]
 *
 * A run compares only the pages it names: what a change concerns, never what an earlier run
 * already compared, unless that is what broke. By default in Nova and at rest; `--styles` adds the
 * styles a change concerns (`all` for the eight) and `--states` opens every state too. `--list`
 * prints the routes and stops.
 *
 * `--changed` (what `vp run conformance:pr` runs) keeps the pages whose own sources import, at any
 * depth, a file changed since `--since` (`origin/main` by default), and stops when more than
 * `MAX_CHANGED` do: name the pages the change concerns with `--pages` instead. `--all` is the
 * whole matrix, for a change that truly reaches every page. `--shard` is the harness's.
 *
 * `--framework vue` (or `svelte`, `solid`, `angular`, or `vue/reka`, `react/uisdk` for a framework's other base) compares that framework's pages with React's
 * on the same site instead: React is the benchmark the other frameworks are built against, and it
 * already matches upstream. A page is any item in the framework's `examples` folder, `-example`
 * pages and docs demos alike, against Base UI's of the same name; `--all` is every one React's Base
 * UI also has. Their reviewed differences are `conformance/framework-differences.json`.
 * `--reference kirana` compares with React's Kirana Primitives pages instead, for the components only the
 * Kirana Primitives bases have.
 * `--lang ar` reads both pages in that language, for the `-rtl` demos, which are left to right
 * without it (upstream shows them inside its docs pages only, so they have no upstream side).
 *
 * Upstream's captures are cached between runs (`node_modules/.cache/kirana-ui-conformance`, by the
 * manifest's pin; `CONFORMANCE_CACHE` to move it): upstream needs serving only for a page not
 * captured yet.
 *
 * Needs the site's Worker (`SITE_URL`, default `http://localhost:8787`), upstream's `apps/v4`
 * served at the manifest's commit (`UPSTREAM_URL`, default `http://localhost:4000`), and a
 * kirana-lab checkout with its harness installed (`KIRANA_LAB`, default beside this repository).
 */
import { spawnSync } from "node:child_process"
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { parseArgs } from "node:util"

const ROOT = join(import.meta.dirname, "..")
const BASES = join(ROOT, "registry", "bases")
const EXPECTED = join(ROOT, "conformance", "expected-differences.json")
const FRAMEWORK_EXPECTED = join(
  ROOT,
  "conformance",
  "framework-differences.json"
)

/**
 * Each style's code on upstream's site, which reads `?preset=` over any axis parameter: its own
 * `encodePreset({ style })` (`packages/registry/src/preset/preset.ts`). The site reads the same codes.
 */
const PRESETS: Record<string, string> = {
  nova: "b0",
  vega: "bIkeymG",
  lyra: "buFywKm",
  maia: "bbVJxYW",
  mira: "b1D0dv72",
  luma: "b1VlIttI",
  rhea: "b27GcrRo",
  sera: "b1oVxsfY",
}

const { values } = parseArgs({
  allowPositionals: true,
  options: {
    changed: { type: "boolean", default: false },
    all: { type: "boolean", default: false },
    states: { type: "boolean", default: false },
    since: { type: "string" },
    styles: { type: "string" },
    shard: { type: "string" },
    list: { type: "boolean", default: false },
    pages: { type: "string" },
    framework: { type: "string" },
    // React's base a framework's pages are compared with: Base UI's, or another (`kirana`) for
    // the items only that base has.
    reference: { type: "string" },
    // The language a right-to-left demo is read in (`ar`, `he`), with `--framework`: the preview
    // is left to right without it.
    lang: { type: "string" },
  },
})
const changedFrom = values.changed ? (values.since ?? "origin/main") : undefined

if (!values.pages && !values.changed && !values.all) {
  console.error(
    "conformance: name the pages a change concerns (--pages tabs-example,login-01), or --changed, or --all"
  )
  process.exit(2)
}

/** The most pages `--changed` compares; past it, the run names the pages instead. */
const MAX_CHANGED = 8

const styles = (
  values.styles === "all"
    ? Object.keys(PRESETS)
    : (values.styles?.split(",") ?? ["nova"])
).filter((style) => {
  if (!PRESETS[style]) {
    console.error(`conformance: no upstream code for ${style}`)
    process.exit(2)
  }
  return true
})

/** Each framework's base and its examples' extension, for `--framework`. */
const FRAMEWORKS: Record<string, { base: string; extension: string }> = {
  // React's other bases against its Base UI pages: `react/uisdk` (ui-sdk).
  react: { base: "base", extension: ".tsx" },
  vue: { base: "ark", extension: ".vue" },
  svelte: { base: "ark", extension: ".svelte" },
  solid: { base: "ark", extension: ".tsx" },
  angular: { base: "ng", extension: ".ts" },
}
// `vue` is its first base, Ark UI's; `vue/reka` names another.
const [frameworkName, frameworkBase] = (values.framework ?? "").split("/")
const framework =
  frameworkName && FRAMEWORKS[frameworkName]
    ? {
        ...FRAMEWORKS[frameworkName],
        base: frameworkBase ?? FRAMEWORKS[frameworkName].base,
      }
    : undefined
if (values.framework && !framework) {
  console.error(`conformance: no framework ${values.framework}`)
  process.exit(2)
}
if (values.lang && !framework) {
  console.error(
    "conformance: --lang takes --framework (upstream has no page for a -rtl demo)"
  )
  process.exit(2)
}
if (framework && values.changed) {
  console.error("conformance: --framework takes --pages or --all")
  process.exit(2)
}

/** React's base the other frameworks' pages are compared with (`--reference`, Base UI's unless said). */
const reference = values.reference ?? "base"

/** Example files upstream's site serves on no route (`component-example`: its registry only). */
const NOT_ON_UPSTREAM = new Set(["component-example.tsx"])

/** The pages upstream also has: its examples, and the blocks, each with its entry file. */
function pages(base: string) {
  const folder = join(BASES, `react-${base}`)
  const examples = readdirSync(join(folder, "examples"))
    .filter(
      (file) => file.endsWith("-example.tsx") && !NOT_ON_UPSTREAM.has(file)
    )
    .map((file) => ({
      name: file.replace(/\.tsx$/, ""),
      entry: join(folder, "examples", file),
    }))
  const blocks = readdirSync(join(folder, "blocks")).map((name) => ({
    name,
    entry: join(folder, "blocks", name, "page.tsx"),
  }))
  return [...examples, ...blocks]
}

/** Every registry file a page reaches through relative imports. */
function closure(entry: string, seen = new Set<string>()): Set<string> {
  if (seen.has(entry)) return seen
  seen.add(entry)
  const text = readFileSync(entry, "utf8")
  for (const match of text.matchAll(
    /(?:from|import)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g
  )) {
    const target = resolve(dirname(entry), match[1])
    const file = [
      target,
      ...[".ts", ".tsx", "/index.ts"].map((ext) => target + ext),
    ].find((candidate) => existsSync(candidate) && statSync(candidate).isFile())
    if (file) closure(file, seen)
  }
  return seen
}

function changedFiles(ref: string): string[] | undefined {
  const base = spawnSync("git", ["merge-base", ref, "HEAD"], {
    cwd: ROOT,
    encoding: "utf8",
  })
  if (base.status !== 0) return undefined
  const diff = spawnSync("git", ["diff", "--name-only", base.stdout.trim()], {
    cwd: ROOT,
    encoding: "utf8",
  })
  return diff.stdout.split("\n").filter(Boolean)
}

const changed = changedFrom ? changedFiles(changedFrom) : undefined
if (changedFrom && !changed) {
  console.error(`conformance: ${changedFrom} is not a ref here`)
  process.exit(2)
}
const touches = (entry: string) =>
  !changed ||
  [...closure(entry)].some((file) => changed.includes(relative(ROOT, file)))

const routes = (bases: string[], only?: (name: string) => boolean) =>
  bases.flatMap((base) =>
    pages(base)
      .filter(
        (page) =>
          (!only || only(page.name)) &&
          (!values.pages || values.pages.split(",").includes(page.name)) &&
          touches(page.entry)
      )
      .flatMap((page) =>
        styles.map(
          (style) =>
            `/preview/react/${base}/${page.name}?preset=${PRESETS[style]}`
        )
      )
  )

const lab = join(
  process.env.KIRANA_LAB ?? join(ROOT, "..", "kirana-lab"),
  "packages",
  "harness"
)
if (!existsSync(join(lab, "conformance", "compare.ts"))) {
  console.error(`conformance: no kirana-lab harness at ${lab} (set KIRANA_LAB)`)
  process.exit(2)
}
const out =
  process.env.OUT ?? join(process.env.TMPDIR ?? "/tmp", "kirana-ui-conformance")

/**
 * Upstream's captures, kept between runs: upstream is pinned (`upstream/shadcn.json`), so a page
 * captured once at a width, a scheme and a state never needs its server again. The directory is
 * named for the pin (`UPSTREAM_PIN` when the served checkout is another); the harness keys each
 * capture by its own source and Chrome's version too. Passed only to a harness that has the flag.
 */
const pin =
  process.env.UPSTREAM_PIN ??
  [
    ...new Set(
      Object.values(
        (
          JSON.parse(
            readFileSync(join(ROOT, "upstream", "shadcn.json"), "utf8")
          ) as { items: Record<string, { ported: string }> }
        ).items
      ).map((item) => item.ported)
    ),
  ]
    .sort()
    .join("-")
const cache =
  process.env.CONFORMANCE_CACHE ??
  join(
    ROOT,
    "node_modules",
    ".cache",
    "kirana-ui-conformance",
    `upstream-${pin}`
  )
const caching = readFileSync(
  join(lab, "conformance", "compare.ts"),
  "utf8"
).includes("--expected-cache")

/** The site's URL under another name for the same server (`localhost` ⇄ `127.0.0.1`). */
function sameSiteAgain(site: string) {
  const url = new URL(site)
  url.hostname = url.hostname === "localhost" ? "127.0.0.1" : "localhost"
  return url.href.replace(/\/$/, "")
}

function compare(name: string, paths: string[], ...options: string[]) {
  if (paths.length === 0) return true
  console.log(`\n== ${name}: ${paths.length} route(s)`)
  const result = spawnSync(
    "bun",
    [
      "conformance/compare.ts",
      "--actual",
      process.env.SITE_URL ?? "http://localhost:8787",
      ...(framework
        ? [
            // The same site on both sides, React's Base UI page as the expected one; never
            // cached, since React's side changes with the registry. Named differently: the
            // harness rewrites the path only for a URL that is not the actual one.
            "--expected",
            sameSiteAgain(process.env.SITE_URL ?? "http://localhost:8787"),
            "--label",
            "react",
            "--expected-path",
            `/preview/${frameworkName}/${framework.base}/=/preview/react/${reference}/`,
            "--expected-differences",
            FRAMEWORK_EXPECTED,
          ]
        : [
            "--expected",
            process.env.UPSTREAM_URL ?? "http://localhost:4000",
            "--label",
            "upstream",
            "--expected-path",
            "/preview/react/=/preview/",
            "--expected-differences",
            EXPECTED,
            ...(caching ? ["--expected-cache", cache] : []),
          ]),
      "--group",
      '[data-slot="example"]',
      "--paths",
      paths.join(","),
      "--out",
      join(out, `${name}.json`),
      ...(values.shard ? ["--shard", values.shard] : []),
      ...options,
    ],
    {
      cwd: lab,
      stdio: "inherit",
      env: {
        ...process.env,
        KIRANA_CHROME_CHANNEL: process.env.KIRANA_CHROME_CHANNEL ?? "chrome",
      },
    }
  )
  return result.status === 0
}

/**
 * A framework's pages against React's on the same site: every item it has that React's Base UI has
 * too, or the ones `--pages` names.
 */
/** Pages of a preview app's own, not items, which React's has too (`charts-base.tsx`, `showcase.tsx`). */
const APP_PAGES = ["charts", "showcase"]

/** The app pages a framework's preview builds for a base (its `previewPages` extras). */
function frameworkAppPages(name: string, base: string) {
  const config = join(ROOT, "apps", `preview-${name}`, "vite.config.ts")
  if (!existsSync(config)) return []
  const call = [
    ...readFileSync(config, "utf8").matchAll(/previewPages\(\{([^}]*)\}\)/g),
  ].find(([, options]) => options!.includes(`base: "${base}"`))?.[1]
  const extra = call?.match(/extra: \[([^\]]*)\]/)?.[1] ?? ""
  return [...extra.matchAll(/"([\w-]+)"/g)].map(([, page]) => page)
}

function frameworkRoutes() {
  const { base, extension } = framework!
  const folder = join(BASES, `${frameworkName}-${base}`, "examples")
  const react = new Set(
    readdirSync(join(BASES, `react-${reference}`, "examples")).map((file) =>
      file.replace(/\.tsx$/, "")
    )
  )
  // Blocks too: a block the framework has (`blocks/<name>/page<extension>`) that React's base has.
  const blocks = join(BASES, `${frameworkName}-${base}`, "blocks")
  const reactBlocks = join(BASES, `react-${reference}`, "blocks")
  if (existsSync(reactBlocks))
    for (const block of readdirSync(reactBlocks)) react.add(block)
  const reactCharts = join(BASES, `react-${reference}`, "charts")
  if (existsSync(reactCharts))
    for (const file of readdirSync(reactCharts))
      react.add(file.replace(/\.tsx$/, ""))
  const charts = join(BASES, `${frameworkName}-${base}`, "charts")
  return [
    ...readdirSync(folder)
      .filter((file) => file.endsWith(extension))
      .map((file) => file.slice(0, -extension.length)),
    ...(existsSync(blocks)
      ? readdirSync(blocks).filter((block) =>
          existsSync(join(blocks, block, `page${extension}`))
        )
      : []),
    ...(existsSync(charts)
      ? readdirSync(charts)
          .filter((file) => file.endsWith(extension))
          .map((file) => file.slice(0, -extension.length))
      : []),
    // The preview apps' own pages both have: `/create`'s charts and the home page's showcase.
    ...APP_PAGES.filter((page) =>
      frameworkAppPages(frameworkName!, base).includes(page)
    ),
  ]
    .filter(
      (name) =>
        (react.has(name) || APP_PAGES.includes(name)) &&
        (!values.pages || values.pages.split(",").includes(name))
    )
    .flatMap((name) =>
      styles.map(
        (style) =>
          `/preview/${frameworkName}/${base}/${name}?preset=${PRESETS[style]}${values.lang ? `&lang=${values.lang}` : ""}`
      )
    )
}

if (framework) {
  const paths = frameworkRoutes()
  if (values.list) {
    console.log(paths.join("\n"))
    process.exit(0)
  }
  const passes = [compare(`${values.framework!.replace("/", "-")}-rest`, paths)]
  if (values.states)
    passes.push(
      compare(
        `${values.framework!.replace("/", "-")}-states`,
        paths,
        "--states"
      )
    )
  process.exit(passes.every(Boolean) ? 0 : 1)
}

const all = routes(["base", "aria"])
if (values.list) {
  console.log(all.join("\n"))
  process.exit(0)
}
if (all.length === 0) {
  console.log("conformance: no page reaches a changed file")
  process.exit(0)
}
const named = new Set(all.map((route) => route.split("/")[4]!.split("?")[0]))
if (values.changed && !values.all && named.size > MAX_CHANGED) {
  console.error(
    `conformance: the change reaches ${named.size} pages (${[...named].join(", ")}); compare the ones it concerns with --pages, or every page with --all`
  )
  process.exit(2)
}
// React Aria's DialogTrigger and MenuTrigger render no element: its overlays open from the first
// button in an example.
const passes = !values.states
  ? [compare("rest", all)]
  : [
      compare("rest", all),
      compare("states", all, "--states"),
      compare(
        "aria-dialogs",
        routes(["aria"], (name) => name === "dialog-example"),
        "--states",
        "dialog-open",
        "--trigger",
        'dialog-open=[data-slot="example-content"] button'
      ),
      compare(
        "aria-dropdowns",
        routes(["aria"], (name) => name === "dropdown-menu-example"),
        "--states",
        "dropdown-open,dropdown-row-highlighted",
        "--trigger",
        'dropdown-open=[data-slot="example-content"] button',
        "--trigger",
        'dropdown-row-highlighted=[data-slot="example-content"] button'
      ),
    ]
process.exit(passes.every(Boolean) ? 0 : 1)
