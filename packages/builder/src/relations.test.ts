import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

import { afterAll, describe, expect, it } from "vite-plus/test"

import type { Base } from "./flatten"
import { classifier, flattenHandle, flattenRecipe } from "./flatten"
import { generate } from "./generate"
import type { Names } from "./generate"
import type { Combination, Item } from "./items"
import { css, relation } from "./kirana-stub"
import { marker } from "./markers"
import { readsOf, unreadRelations, unresolvedImports } from "./relations"

const mira = marker({
  kind: "read",
  relation: "ui",
  how: "within",
  condition: '[data-style="mira"]',
})

/**
 * Three modules as the registry writes them: a relation read by a per-base handle (`slider`), one
 * read under one style (`native-select`), one read only through a constant markup imports (`toggle`).
 */
const aScope = relation("a")
const bScope = relation("b")
const cScope = relation("c")
const IN_C = cScope.within('[aria-pressed="true"]')
const dScope = relation("d")
const MODULES = new Map<string, Record<string, unknown>>([
  [
    "a.styles.ts",
    {
      aScope,
      a: {
        root: css(aScope.anchor, { width: "100%" }),
        thumbAria: css({ height: { [aScope.within("[x]")]: "1px" } }),
      },
    },
  ],
  [
    "b.styles.ts",
    {
      bScope,
      b: {
        wrapper: css(bScope.anchor, { display: "flex" }),
        icon: css({
          width: { base: "1rem", [mira]: { [bScope.parent("[y]")]: "2rem" } },
        }),
      },
    },
  ],
  ["c.styles.ts", { cScope, IN_C, c: { root: css({ display: "grid" }) } }],
  [
    // A style object other modules spread, as `check.styles.ts` exports `checkControl`.
    "d.styles.ts",
    {
      dScope,
      dControl: { color: { [dScope.within(":focus-visible")]: "red" } },
      d: { root: css(dScope.anchor, {}) },
    },
  ],
])

const names: Names = {
  tokens: new Map(),
  axes: new Map(),
  relations: new Map([
    ["a", { module: "a.styles.ts", name: "aScope" }],
    ["b", { module: "b.styles.ts", name: "bScope" }],
    ["c", { module: "c.styles.ts", name: "cScope" }],
    ["d", { module: "d.styles.ts", name: "dScope" }],
  ]),
}

/** Markup per base: Ark UI's reads neither `a`'s per-base handle nor `c`; React Aria's reads both. */
const MARKUP: Record<string, Record<string, string>> = {
  ark: {
    "bases/vue-ark/ui/a.vue": `import { a } from "../../../styles/a.styles"\n<div :sx="a.root" />`,
    "bases/vue-ark/ui/c.vue": `import { c } from "../../../styles/c.styles"\n<div :sx="c.root" />`,
  },
  aria: {
    "bases/react-aria/ui/a.tsx": `import { a } from "../../../styles/a.styles"\n<div sx={[a.root, a.thumbAria]} />`,
    "bases/react-aria/ui/c.tsx": `import { c, IN_C } from "../../../styles/c.styles"\nconst icon = css({ fill: { [IN_C]: "red" } })`,
  },
}

const registry = mkdtempSync(join(tmpdir(), "kirana-ui-relations-"))
afterAll(() => rmSync(registry, { recursive: true, force: true }))
for (const files of Object.values(MARKUP))
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(registry, file)), { recursive: true })
    writeFileSync(join(registry, file), text)
  }

const combination = (base: Base, framework: "vue" | "react"): Combination => ({
  id: `${framework}-${base}-nova`,
  framework,
  base,
  bases: `${framework}-${base}`,
  style: "nova",
})
const COMBINATIONS = [combination("ark", "vue"), combination("aria", "react")]
const ITEMS: Item[] = [
  {
    name: "everything",
    type: "registry:ui",
    title: "",
    description: "",
    files: (on) => [
      ...Object.keys(MARKUP[on.base] ?? {}),
      ...[...MODULES.keys()].map((module) => `styles/${module}`),
    ],
  },
]

const unread = (style: string, base: Base) =>
  unreadRelations(
    {
      registry,
      combinations: COMBINATIONS,
      items: ITEMS,
      modules: MODULES,
      names,
      shipped: () => new Set(MODULES.keys()),
    },
    style,
    base === "ark" ? "vue" : "react",
    base
  )

const written = (module: string, style: string, base: Base) => {
  const classify = classifier({ style, base })
  return generate(MODULES.get(module)!, names, {
    flatten: (handle) => flattenHandle(handle, classify),
    flattenRecipe: (handle) => flattenRecipe(handle, classify),
    keepHandle: (path) => !path.endsWith("Aria") || base === "aria",
    unread: unread(style, base),
    imports: (core) => `./${core}`,
    header: "",
    module,
    relationsFrom: (owner) => ({ specifier: `./${owner}`, own: false }),
  }).code
}

describe("a relation's reads", () => {
  it("are found in keys and values, nested in other markers too", () => {
    expect([...readsOf({ width: { [aScope.within()]: "1px" } })]).toEqual(["a"])
    expect([...readsOf([`calc(${bScope.parent()} + 1px)`])]).toEqual(["b"])
    expect(readsOf({ width: "1px" }).size).toBe(0)
  })
})

describe("relations nothing installed on a base reads", () => {
  it("follow the per-base handles each base keeps", () => {
    expect(unread("nova", "ark").relations.has("a")).toBe(true)
    expect(unread("nova", "aria").relations.has("a")).toBe(false)
  })

  it("follow the style the module is flattened to", () => {
    expect(unread("nova", "ark").relations.has("b")).toBe(true)
    expect(unread("mira", "ark").relations.has("b")).toBe(false)
  })

  it("count a module's constants as reads, which it writes whole whoever imports them", () => {
    expect(unread("nova", "ark").relations.has("c")).toBe(false)
    expect(unread("nova", "ark").relations.has("d")).toBe(false)
  })

  it("lose their anchor and their declaration in the flattened module", () => {
    const ark = written("a.styles.ts", "nova", "ark")
    expect(ark).not.toContain("aScope")
    expect(ark).not.toContain("relation")
    expect(ark).toContain("root: css({")
    const nova = written("b.styles.ts", "nova", "ark")
    expect(nova).not.toContain("bScope")
  })

  it("keep both where a file on the base reads them", () => {
    const aria = written("a.styles.ts", "nova", "aria")
    expect(aria).toContain(`export const aScope = relation("a")`)
    expect(aria).toContain("css(aScope.anchor, {")
    const styled = written("b.styles.ts", "mira", "ark")
    expect(styled).toContain("css(bScope.anchor, {")
    expect(written("c.styles.ts", "nova", "ark")).toContain(
      `export const cScope = relation("c")`
    )
  })

  it("keep their declaration where markup names them, to anchor them itself", () => {
    const anchored = join(registry, "bases/vue-ark/ui/b.vue")
    writeFileSync(
      anchored,
      `import { bScope } from "../../../styles/b.styles"\n<div :sx="bScope.anchor" />`
    )
    ITEMS.push({
      ...ITEMS[0]!,
      name: "anchoring",
      files: (on) =>
        on.base === "ark" ? ["bases/vue-ark/ui/b.vue"] : undefined,
    })
    try {
      // A fresh registry path: the installed files are read once per registry and base.
      const { relations, declarations } = unreadRelations(
        {
          registry: `${registry}/.`,
          combinations: COMBINATIONS,
          items: ITEMS,
          modules: MODULES,
          names,
          shipped: () => new Set(MODULES.keys()),
        },
        "nova",
        "vue",
        "ark"
      )
      expect(relations.has("b")).toBe(true)
      expect(declarations.has("b")).toBe(false)
    } finally {
      ITEMS.pop()
    }
  })
})

describe("a flattened module's imports of another", () => {
  const modules: Record<string, string> = {
    "field-scope.styles.ts": `export const fieldScope = relation("field")\nexport { other as again }\n`,
    "check.styles.ts": `import {\n  again,\n  fieldLabelScope,\n  fieldScope,\n} from "./field-scope.styles"\n`,
  }
  it("name what the other still exports", () => {
    expect(
      unresolvedImports(
        "angular-ng-nova",
        Object.keys(modules),
        (module) => modules[module]!
      )
    ).toEqual([
      "angular-ng-nova: check.styles.ts imports fieldLabelScope from field-scope.styles.ts, which its flattened module does not export",
    ])
  })
})
