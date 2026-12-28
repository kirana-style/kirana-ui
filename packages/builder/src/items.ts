/**
 * The registry's items: what each one is, and its source files for each base. The builder reads the
 * rest from the files themselves (dependencies from their imports, the style modules flattened per
 * combination).
 *
 * Paths are relative to `registry/`. A file's place in an installed project follows from its source
 * path (`installedPath`).
 */
import { existsSync, readdirSync } from "node:fs"
import { join } from "node:path"

import { BLOCKS, blockInfo } from "../../../registry/blocks"
import { CHARTS } from "../../../registry/charts"
import { PORTING_BASES } from "../../../registry/core/config"
import type { Base } from "./flatten"

export type Framework = "react" | "vue" | "svelte" | "solid" | "angular"

export type Combination = {
  /** `<framework>-<base>-<style>`: `react-base-nova`. */
  id: string
  framework: Framework
  base: Base
  /** The folder of its markup under `registry/bases`. */
  bases: string
  style: string
}

export const STYLES = [
  "nova",
  "vega",
  "lyra",
  "maia",
  "mira",
  "luma",
  "rhea",
  "sera",
] as const

export const FRAMEWORK_BASES = [
  { framework: "react", base: "base", bases: "react-base" },
  { framework: "react", base: "aria", bases: "react-aria" },
  { framework: "react", base: "uisdk", bases: "react-uisdk" },
  { framework: "react", base: "kirana", bases: "react-kirana" },
  { framework: "vue", base: "ark", bases: "vue-ark" },
  { framework: "vue", base: "reka", bases: "vue-reka" },
  { framework: "vue", base: "uisdk", bases: "vue-uisdk" },
  { framework: "vue", base: "kirana", bases: "vue-kirana" },
  { framework: "svelte", base: "ark", bases: "svelte-ark" },
  { framework: "svelte", base: "bits", bases: "svelte-bits" },
  { framework: "svelte", base: "uisdk", bases: "svelte-uisdk" },
  { framework: "svelte", base: "kirana", bases: "svelte-kirana" },
  { framework: "solid", base: "ark", bases: "solid-ark" },
  { framework: "solid", base: "kirana", bases: "solid-kirana" },
  { framework: "solid", base: "uisdk", bases: "solid-uisdk" },
  { framework: "angular", base: "ng", bases: "angular-ng" },
  { framework: "angular", base: "kirana", bases: "angular-kirana" },
  { framework: "angular", base: "uisdk", bases: "angular-uisdk" },
] as const

export const COMBINATIONS: Combination[] = FRAMEWORK_BASES.flatMap((entry) =>
  STYLES.map((style) => ({ ...entry, id: `${entry.bases}-${style}`, style }))
)

export type Item = {
  name: string
  type: "registry:ui" | "registry:lib" | "registry:block"
  title: string
  description: string
  /** Its files for a combination, relative to `registry/`; `undefined` when the base has none. */
  files: (combination: Combination) => string[] | undefined
  /**
   * Only in Kirana's format, whose style modules travel as written: a helper they import, which
   * flattening inlines into shadcn/ui's.
   */
  kiranaOnly?: true
  /** A design system's wiring, in Kirana's format only. */
  setup?: {
    config?: { module: string; export: string }
    stylesheets?: string[]
    document?: { module: string; export: string }
  }
}

const react = (combination: Combination) => combination.framework === "react"

/**
 * Whether a combination is on Solid 2: Solid on ui-sdk and on Kirana Primitives, whose adapters need it.
 * Solid on Ark UI is Solid 1's.
 */
const solid2 = (combination: Combination) =>
  combination.framework === "solid" &&
  (combination.base === "uisdk" || combination.base === "kirana")

/** Solid's helpers for a combination: Solid 2's (`lib/solid2`) or Solid 1's (`lib/solid`). */
const solidLib = (combination: Combination) =>
  solid2(combination) ? "lib/solid2" : "lib/solid"

/**
 * A component's markup: one file for React and Solid (`.tsx`) and Angular (`.ts`, its directives),
 * a folder of single-file components with an `index.ts` for Vue and Svelte.
 */
function markupOf(name: string, combination: Combination): string {
  const folder = `bases/${combination.bases}/ui`
  switch (combination.framework) {
    case "react":
    case "solid":
      return `${folder}/${name}.tsx`
    case "angular":
      return `${folder}/${name}.ts`
    default:
      return `${folder}/${name}/*`
  }
}

/** The frameworks that have the components built on Kirana Primitives alone (`["kirana"]`): all five. */
const KIRANA_ONLY: Framework[] = ["react", "vue", "svelte", "solid", "angular"]

/** Every framework: the components each one has (Button, Card, Skeleton so far). */
const ALL: Framework[] = ["react", "vue", "svelte", "solid", "angular"]

/**
 * A component: its markup in each base, and its style module. `bases` narrows it to the bases that
 * have it, where a framework's other base has no such part (React Aria has no menubar).
 */
function component(
  name: string,
  title: string,
  description: string,
  frameworks: Framework[] = ["react", "vue"],
  bases?: Base[]
): Item {
  return {
    name,
    type: "registry:ui",
    title,
    description,
    files: (combination) => {
      if (
        !frameworks.includes(combination.framework) &&
        !(frameworks.includes("vue") && ported(name, combination))
      )
        return undefined
      if (bases && !bases.includes(combination.base)) return undefined
      // A base being ported has a component once its markup is written.
      if (
        PORTING_BASES.includes(combination.bases) &&
        !existsSync(
          join(REGISTRY, markupOf(name, combination).replace(/\/\*$/, ""))
        )
      )
        return undefined
      return [markupOf(name, combination), `styles/${name}.styles.ts`]
    },
  }
}

/**
 * The frameworks being ported after Vue, built against React's pages: each has a component Vue
 * has once its markup is written.
 */
const PORTING: Framework[] = ["svelte", "solid", "angular"]

// A base while it is ported against React's pages (`registry/core/config.ts`): its components
// appear as their markup is written. Vue on Reka UI and Svelte on Bits UI are whole (Bits UI
// has no toast, which the toast's item leaves out by its bases), and so are React, Vue and Svelte
// on ui-sdk, and every Kirana Primitives base. None is being ported now.
export { PORTING_BASES }

function ported(name: string, combination: Combination): boolean {
  return (
    PORTING.includes(combination.framework) &&
    existsSync(join(REGISTRY, markupOf(name, combination).replace(/\/\*$/, "")))
  )
}

/** A style module more than one component reads. */
function sharedStyles(name: string, description: string): Item {
  return {
    name: `${name}-styles`,
    type: "registry:ui",
    title: `${name[0].toUpperCase()}${name.slice(1)} styles`,
    description,
    files: () => [`styles/${name}.styles.ts`],
  }
}

/** The registry's folder, which a block's files are listed from. */
const REGISTRY = join(import.meta.dirname, "..", "..", "..", "registry")

/** A block's files in a combination's base: its page first, then its parts and data, sorted. */
function blockFiles(bases: string, name: string): string[] {
  const root = join(REGISTRY, "bases", bases, "blocks", name)
  const walk = (folder: string): string[] =>
    readdirSync(join(root, folder), { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory()
        ? walk(join(folder, entry.name))
        : [join(folder, entry.name)]
    )
  return walk("")
    .sort((left, right) =>
      left.startsWith("page.")
        ? -1
        : right.startsWith("page.")
          ? 1
          : left.localeCompare(right)
    )
    .map((file) => `bases/${bases}/blocks/${name}/${file}`)
}

/** A chart's file's extension, by framework. */
const CHART_EXTENSIONS: Record<Framework, string> = {
  react: "tsx",
  vue: "vue",
  svelte: "svelte",
  solid: "tsx",
  angular: "ts",
}

/** A framework's components written for one chart or demo, `components/<name>/`, if any. */
function localComponents(bases: string, name: string): string[] {
  const folder = join(REGISTRY, "bases", bases, "components", name)
  return existsSync(folder)
    ? readdirSync(folder)
        .sort()
        .map((file) => `bases/${bases}/components/${name}/${file}`)
    : []
}

/** A block, as an item: `registry/blocks.ts` names it, its folder holds it, React draws it (a
 * base being ported once it has the folder), and each other framework whose base has its folder. */
function blockItem(name: string): Item {
  return {
    name,
    type: "registry:block",
    title: blockInfo(name).title,
    description: blockInfo(name).description,
    files: (combination) =>
      (react(combination) && !PORTING_BASES.includes(combination.bases)) ||
      existsSync(join(REGISTRY, "bases", combination.bases, "blocks", name))
        ? blockFiles(combination.bases, name)
        : undefined,
  }
}

/**
 * The labels provider's files for each framework, beside the English defaults they share: Svelte's
 * is a component and the context its parts read, Solid's is Solid 1's or Solid 2's by the base.
 */
const LABELS_PROVIDERS: Record<
  Framework,
  (combination: Combination) => string[]
> = {
  react: () => ["lib/labels-provider.tsx"],
  vue: () => ["lib/vue/labels-provider.ts"],
  svelte: () => [
    "lib/svelte/labels-provider.ts",
    "lib/svelte/labels-context.ts",
    "lib/svelte/LabelsProvider.svelte",
  ],
  solid: (combination) => [`${solidLib(combination)}/labels-provider.tsx`],
  angular: () => ["lib/angular/labels-provider.ts"],
}

/** The icon placeholder's data: the map, and the libraries it loads when a design draws them. */
const ICON_DATA = [
  "icons/data.ts",
  "icons/hugeicons.ts",
  "icons/tabler.ts",
  "icons/phosphor.ts",
  "icons/remixicon.ts",
]

/**
 * A base being ported has a part once its markup is written, for every UI item, the ones that name
 * their files themselves too (`direction` …), not only those `component()` builds.
 */
function gated(item: Item): Item {
  if (item.type !== "registry:ui") return item
  return {
    ...item,
    files: (combination) => {
      const files = item.files(combination)
      // Only the base's own files can be missing: a shared style module has none.
      if (
        files &&
        PORTING_BASES.includes(combination.bases) &&
        files.some(
          (file) =>
            file.startsWith(`bases/${combination.bases}/`) &&
            !existsSync(join(REGISTRY, file.replace(/\/\*$/, "")))
        )
      )
        return undefined
      return files
    },
  }
}

const ALL_ITEMS: Item[] = [
  {
    name: "kirana",
    type: "registry:lib",
    title: "Kirana design system",
    description:
      "The design system's tokens, axes and scales, the Kirana configuration a project spreads, and a theme of the project's own to start from.",
    files: () => [
      "core/attributes.ts",
      "core/axes.ts",
      "core/base-color-palette.ts",
      "core/base-colors.ts",
      "core/chart-color-palette.ts",
      "core/chart-colors.ts",
      "core/config.ts",
      "core/context.ts",
      "core/kirana.ts",
      "core/neutral.ts",
      "core/root.ts",
      "core/scales.ts",
      "core/states.ts",
      "core/theme-palette.ts",
      "core/themes.ts",
      "core/tokens.ts",
      "core/document.ts",
      "core/brand.ts",
      "styles/reset.css",
    ],
    // How `kirana-style ui init` wires it into a project.
    setup: {
      config: {
        module: "@/registry/lib/kirana/kirana",
        export: "installConfig",
      },
      stylesheets: ["@/registry/ui/reset.css"],
      document: {
        module: "@/registry/lib/kirana/document",
        export: "htmlStyles",
      },
    },
  },
  {
    name: "sx",
    type: "registry:lib",
    title: "sx",
    description:
      "The sx prop React components take in place of className, and the props type that adds it.",
    // Vue merges a caller's `:sx` with Kirana's own `useSx()`, so it needs no helper.
    files: (combination) => (react(combination) ? ["lib/sx.ts"] : undefined),
  },
  {
    name: "uisdk-slot",
    type: "registry:lib",
    title: "ui-sdk slot",
    description:
      "A ui-sdk part under the registry's slot name: its tag as Base UI's, or the caller's render with the slot added; on Angular, kept as ui-sdk writes its own, with the inputs a hosting directive gives its part.",
    // ui-sdk writes its own `data-slot` on each part, which only a `render` element overrides;
    // Angular has none, so its parts keep the slot themselves.
    files: (combination) =>
      combination.base !== "uisdk"
        ? undefined
        : combination.framework === "react"
          ? ["lib/uisdk-slot.ts"]
          : combination.framework === "vue"
            ? ["lib/vue/uisdk-slot.ts"]
            : combination.framework === "svelte"
              ? ["lib/svelte/uisdk-slot.ts", "lib/svelte/UisdkPart.svelte"]
              : combination.framework === "solid"
                ? ["lib/solid2/uisdk-part.tsx"]
                : combination.framework === "angular"
                  ? ["lib/angular/uisdk-slot.ts", "lib/angular/host-input.ts"]
                  : undefined,
  },
  {
    name: "above-modals",
    type: "registry:lib",
    title: "Above modals",
    description:
      "An element of the page, a toaster from another package, kept over ui-sdk's modals in the browser's top layer.",
    files: (combination) =>
      combination.base === "uisdk"
        ? ["lib/above-modals.ts", "styles/above-modals.styles.ts"]
        : undefined,
  },
  {
    name: "icon-placeholder",
    type: "registry:lib",
    title: "Icon placeholder",
    description:
      "An icon named for every icon library, drawn in the one the project uses.",
    // Each framework's own placeholder over the same data: Lucide's and Hugeicons' in `data.ts`,
    // each other library's in a file it loads on demand.
    files: (combination) =>
      react(combination)
        ? [...ICON_DATA, "icons/icon-placeholder.tsx"]
        : combination.framework === "vue"
          ? [...ICON_DATA, "icons/IconPlaceholder.vue", "icons/vue.ts"]
          : combination.framework === "svelte"
            ? [...ICON_DATA, "icons/IconPlaceholder.svelte", "icons/svelte.ts"]
            : combination.framework === "solid"
              ? [
                  ...ICON_DATA,
                  `bases/${combination.bases}/ui/icon-placeholder.tsx`,
                ]
              : [...ICON_DATA, "icons/angular.ts"],
  },
  {
    name: "placement",
    type: "registry:lib",
    title: "Placement",
    description:
      "Base UI's side, align and offsets for a popup, as Ark UI's positioning or Reka UI's sides.",
    // Ark UI's frameworks: their popups take Base UI's placement on the content and place it
    // from the root. Reka UI's take Radix's physical sides, turned from Base UI's logical ones.
    files: (combination) =>
      combination.base === "ark" ||
      combination.base === "reka" ||
      combination.base === "bits"
        ? ["lib/placement.ts"]
        : undefined,
  },
  {
    name: "as-child",
    type: "registry:lib",
    title: "As child",
    description:
      "A part's element, or the caller's own through an asChild snippet given the props to spread.",
    // Bits UI and ui-sdk have no element factory: Svelte's parts on them render through
    // `Element.svelte`, with Ark UI's `asChild` (a snippet called with the props function).
    // Kirana Primitives' parts draw a plain element with the adapter's `Primitive`, taking Ark UI's
    // `asChild` through `as-child.ts` on Svelte and `element.tsx` on Solid.
    files: (combination) =>
      combination.framework === "svelte" &&
      (combination.base === "bits" || combination.base === "uisdk")
        ? ["lib/svelte/as-child.ts", "lib/svelte/Element.svelte"]
        : combination.framework === "svelte" && combination.base === "kirana"
          ? ["lib/svelte/as-child.ts"]
          : solid2(combination)
            ? // An element of the design system's own takes Ark UI's `asChild` here too.
              ["lib/solid2/element.tsx"]
            : undefined,
  },
  {
    name: "with-defaults",
    type: "registry:lib",
    title: "With defaults",
    description:
      "A part's default props on Solid 2, which hold while a prop is passed as undefined.",
    // An item of its own: a part with no defaults (Button) installs without it.
    files: (combination) =>
      solid2(combination) ? ["lib/solid2/with-defaults.ts"] : undefined,
  },
  {
    name: "control",
    type: "registry:lib",
    title: "Form control",
    description:
      "What Angular's form controls share: the caller's aria-invalid, kept where ng-primitives clears it.",
    files: (combination) =>
      combination.framework === "angular"
        ? ["lib/angular/control.ts"]
        : undefined,
  },
  {
    name: "presence",
    type: "registry:lib",
    title: "Presence",
    description:
      "An Angular panel in the page only while it is open, with Base UI's motion attributes.",
    files: (combination) =>
      combination.framework === "angular"
        ? ["lib/angular/presence.ts"]
        : undefined,
  },
  {
    name: "own-state",
    type: "registry:lib",
    title: "Own State",
    description:
      "An ng-primitives part's own state, held as it is made, where a nested primitive of its kind would take it over.",
    files: (combination) =>
      combination.framework === "angular"
        ? ["lib/angular/own-state.ts"]
        : undefined,
  },
  {
    name: "popup",
    type: "registry:lib",
    title: "Popup",
    description:
      "Angular's popups on Floating UI, in Base UI's markup: their state, trigger, placement and motion.",
    files: (combination) =>
      combination.framework === "angular"
        ? ["lib/angular/popup.ts"]
        : undefined,
  },
  {
    name: "menu",
    type: "registry:lib",
    title: "Menu",
    description:
      "Angular's menus and select lists: the highlight, the keyboard, items and submenus, as Base UI's.",
    files: (combination) =>
      combination.framework === "angular" ? ["lib/angular/menu.ts"] : undefined,
  },
  {
    name: "modal",
    type: "registry:lib",
    title: "Modal",
    description:
      "Angular's modals in Base UI's markup: the backdrop, focus kept inside, the page locked, the labels.",
    files: (combination) =>
      combination.framework === "angular"
        ? ["lib/angular/modal.ts"]
        : undefined,
  },
  {
    name: "labels",
    type: "registry:lib",
    title: "Labels",
    description:
      "The words the components write themselves, in English, and the provider that translates them.",
    // The English defaults every framework shares, then its provider (`LABELS_PROVIDERS`).
    files: (combination) => [
      "lib/labels.ts",
      ...LABELS_PROVIDERS[combination.framework](combination),
    ],
  },
  {
    name: "use-mobile",
    type: "registry:lib",
    title: "useIsMobile",
    description: "Whether the screen is narrower than the md breakpoint.",
    files: (combination) =>
      react(combination)
        ? ["lib/use-mobile.ts"]
        : combination.framework === "vue"
          ? ["lib/vue/use-mobile.ts"]
          : combination.framework === "svelte"
            ? ["lib/svelte/use-mobile.svelte.ts"]
            : combination.framework === "solid"
              ? [`${solidLib(combination)}/use-mobile.ts`]
              : ["lib/angular/use-mobile.ts"],
  },
  {
    name: "use-copy-to-clipboard",
    type: "registry:lib",
    title: "useCopyToClipboard",
    description:
      "Copies a text to the clipboard and says for a moment that it did, for Copy Button.",
    files: (combination) => [
      react(combination)
        ? "lib/use-copy-to-clipboard.ts"
        : combination.framework === "vue"
          ? "lib/vue/use-copy-to-clipboard.ts"
          : combination.framework === "svelte"
            ? "lib/svelte/use-copy-to-clipboard.svelte.ts"
            : combination.framework === "solid"
              ? `${solidLib(combination)}/use-copy-to-clipboard.ts`
              : "lib/angular/use-copy-to-clipboard.ts",
      "lib/clipboard.ts",
    ],
  },
  {
    name: "use-highlighted-code",
    type: "registry:lib",
    title: "useHighlightedCode",
    description:
      "A code's lines, highlighted with TanStack Highlight, for Code Block.",
    files: (combination) =>
      react(combination)
        ? [
            "lib/use-highlighted-code.ts",
            "lib/highlighter.tsx",
            "lib/highlight-tokens.ts",
            "styles/highlight.styles.ts",
          ]
        : combination.framework === "vue"
          ? [
              "lib/vue/use-highlighted-code.ts",
              "lib/highlight-tokens.ts",
              "styles/highlight.styles.ts",
            ]
          : combination.framework === "svelte"
            ? [
                "lib/svelte/use-highlighted-code.ts",
                "lib/svelte/HighlightedLine.svelte",
                "lib/highlight-tokens.ts",
                "styles/highlight.styles.ts",
              ]
            : combination.framework === "solid"
              ? [
                  `${solidLib(combination)}/use-highlighted-code.tsx`,
                  "lib/highlight-tokens.ts",
                  "styles/highlight.styles.ts",
                ]
              : [
                  "lib/angular/use-highlighted-code.ts",
                  "lib/highlight-tokens.ts",
                  "styles/highlight.styles.ts",
                ],
  },
  sharedStyles("overlay", "How popups, modals and backdrops come and go."),
  sharedStyles(
    "menu",
    "What every menu-shaped popup shares: its surface and rows."
  ),
  sharedStyles("visually-hidden", "Text only a screen reader reaches."),
  sharedStyles(
    "scroll-fade",
    "A scrolling region that fades out at an edge with more to scroll."
  ),
  sharedStyles("shimmer", "A highlight sweeping across text while it works."),
  sharedStyles(
    "check",
    "What a checkbox, a radio and a switch share: their edge, fill and rings over their states."
  ),
  sharedStyles(
    "scope",
    "Relations a component reads of another it may be installed without: a tooltip, an input group, a dropdown menu, a message, and where a part sits in a button group."
  ),
  sharedStyles(
    "field-scope",
    "A Field's relation, and the width a control takes as a Field's child."
  ),
  {
    name: "control-styles",
    type: "registry:ui",
    title: "Control styles",
    description:
      "What form controls share: their focus and invalid rings, colour transitions and icon sizes.",
    files: () => ["styles/control.ts"],
    kiranaOnly: true,
  },
  component(
    "button",
    "Button",
    "Displays a button or a component that looks like a button.",
    ALL
  ),
  component("dialog", "Dialog", "A window overlaid on the page."),
  component(
    "select",
    "Select",
    "Displays a list of options to pick from, triggered by a button."
  ),
  component(
    "dropdown-menu",
    "Dropdown Menu",
    "Displays a menu of actions or functions, triggered by a button."
  ),
  component(
    "tabs",
    "Tabs",
    "A set of layered sections of content, displayed one at a time."
  ),
  {
    ...component(
      "chart",
      "Chart",
      "Charts on TanStack Charts, each series in one of the design's chart colours.",
      ["react", "vue"]
    ),
    // The helpers no framework needs (`lib/chart-helpers.ts`) come with each framework's container.
    files: (combination) =>
      react(combination) ||
      combination.framework === "vue" ||
      ported("chart", combination)
        ? [
            markupOf("chart", combination),
            "styles/chart.styles.ts",
            "lib/chart-helpers.ts",
            // TanStack Charts' Solid adapter is Solid 1's; Solid 2's is the registry's.
            ...(solid2(combination) ? ["lib/solid2/charts.tsx"] : []),
          ]
        : undefined,
  },
  {
    // A data table's core on Solid 2, where `@tanstack/solid-table` is Solid 1's.
    name: "table-solid2",
    type: "registry:lib",
    title: "Table (Solid 2)",
    description:
      "TanStack Table's core bridged to Solid 2's signals, for the data tables on Solid 2.",
    files: (combination) =>
      solid2(combination) ? ["lib/solid2/table.tsx"] : undefined,
  },
  {
    // A long list's virtualizer on Solid 2, where `@tanstack/solid-virtual` is Solid 1's.
    name: "virtualizer-solid2",
    type: "registry:lib",
    title: "Virtualizer (Solid 2)",
    description:
      "TanStack Virtual's core bridged to Solid 2's signals, for the long lists on Solid 2.",
    files: (combination) =>
      solid2(combination) ? ["lib/solid2/virtualizer.ts"] : undefined,
  },
  component(
    "card",
    "Card",
    "Displays a card with a header, content and footer.",
    ALL
  ),
  component("field", "Field", "Combines a label, a control and help text.", [
    "react",
    "vue",
  ]),
  component("input", "Input", "Displays a form input field.", ["react", "vue"]),
  component(
    "checkbox",
    "Checkbox",
    "A control that allows the user to toggle between checked and not checked.",
    ["react", "vue"]
  ),
  component(
    "radio-group",
    "Radio Group",
    "A set of checkable buttons, known as radio buttons, where no more than one can be checked at a time.",
    ["react", "vue"]
  ),
  component(
    "switch",
    "Switch",
    "A control that allows the user to toggle between checked and not checked.",
    ["react", "vue"]
  ),
  {
    name: "json-render",
    type: "registry:ui",
    title: "json-render",
    description:
      "json-render's shadcn/ui catalog drawn with Kirana UI's components: a model composes an interface from them, and JsonRender renders the spec it streams.",
    // The catalog's data and helpers (`lib/json-render.ts`) are the same on every framework; each
    // base's markup implements its components. Angular and Solid 2, which json-render has no
    // renderer for, draw the spec with the registry's own, on json-render's core.
    files: (combination) => [
      markupOf("json-render", combination),
      "styles/json-render.styles.ts",
      "lib/json-render.ts",
      ...(combination.framework === "angular"
        ? ["lib/angular/json-render.ts"]
        : solid2(combination)
          ? ["lib/solid2/json-render.tsx"]
          : []),
    ],
  },
  component("kbd", "Kbd", "Used to display textual user input from keyboard.", [
    "react",
    "vue",
  ]),
  component(
    "spinner",
    "Spinner",
    "An indicator that can be used to show a loading state.",
    ["react", "vue"]
  ),
  component(
    "toggle",
    "Toggle",
    "A two-state button that can be either on or off.",
    ["react", "vue"]
  ),
  component(
    "toggle-group",
    "Toggle Group",
    "A set of two-state buttons that can be toggled on or off.",
    ["react", "vue"]
  ),
  component(
    "native-select",
    "Native Select",
    "A styled native HTML select element with consistent design system integration.",
    ["react", "vue"]
  ),
  component(
    "slider",
    "Slider",
    "An input where the user selects a value from within a given range.",
    ["react", "vue"]
  ),
  component(
    "input-group",
    "Input Group",
    "Add addons, buttons, and helper content to inputs.",
    ["react", "vue"]
  ),
  component(
    "input-otp",
    "Input OTP",
    "Accessible one-time password component with copy-paste functionality.",
    ["react", "vue"]
  ),
  component("table", "Table", "A responsive table component.", [
    "react",
    "vue",
  ]),
  component(
    "textarea",
    "Textarea",
    "Displays a form textarea or a component that looks like a textarea.",
    ["react", "vue"]
  ),
  component(
    "badge",
    "Badge",
    "Displays a badge or a component that looks like a badge.",
    ["react", "vue"]
  ),
  component("alert", "Alert", "Displays a callout for user attention.", [
    "react",
    "vue",
  ]),
  component(
    "aspect-ratio",
    "Aspect Ratio",
    "Displays content within a desired ratio.",
    ["react", "vue"]
  ),
  component(
    "empty",
    "Empty",
    "Use the Empty component to display an empty state.",
    ["react", "vue"]
  ),
  component(
    "item",
    "Item",
    "A versatile component for displaying content with media, title, description, and actions.",
    ["react", "vue"]
  ),
  component(
    "progress",
    "Progress",
    "Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.",
    ["react", "vue"]
  ),
  component(
    "marker",
    "Marker",
    "Displays an inline status, system note, bordered row, or labeled separator in a conversation.",
    ["react", "vue"]
  ),
  component(
    "button-group",
    "Button Group",
    "A container that groups related buttons together with consistent styling.",
    ["react", "vue"]
  ),
  component(
    "scroll-area",
    "Scroll Area",
    "Augments native scroll functionality for custom, cross-browser styling.",
    ["react", "vue"]
  ),
  component(
    "popover",
    "Popover",
    "Displays rich content in a portal, triggered by a button.",
    ["react", "vue"]
  ),
  component(
    "hover-card",
    "Hover Card",
    "For sighted users to preview content available behind a link.",
    ["react", "vue"]
  ),
  component(
    "alert-dialog",
    "Alert Dialog",
    "A modal dialog that interrupts the user with important content and expects a response.",
    ["react", "vue"]
  ),
  component(
    "context-menu",
    "Context Menu",
    "Displays a menu of actions triggered by a right click.",
    ["react", "vue"]
  ),
  component(
    "combobox",
    "Combobox",
    "Autocomplete input with a list of suggestions.",
    ["react", "vue"]
  ),
  component(
    "command",
    "Command",
    "Command menu for search and quick actions.",
    ["react", "vue"]
  ),
  component(
    "drawer",
    "Drawer",
    "A drawer that slides in from an edge of the screen.",
    ["react", "vue"]
  ),
  component(
    "navigation-menu",
    "Navigation Menu",
    "A collection of links for navigating websites.",
    ["react", "vue"],
    // React Aria has none; Angular's is the registry's own.
    ["base", "ark", "ng", "reka", "bits", "uisdk", "kirana"]
  ),
  // On every base but React Aria, which has none: the library's own where it has one, the
  // registry's own bar around the library's menus on Angular's (ng-primitives) and on Ark UI's,
  // whose libraries have none.
  component(
    "menubar",
    "Menubar",
    "A visually persistent menu common in desktop applications that provides quick access to a consistent set of commands.",
    ALL,
    ["base", "ark", "ng", "reka", "bits", "uisdk", "kirana"]
  ),
  component(
    "accordion",
    "Accordion",
    "A vertically stacked set of interactive headings that each reveal a section of content.",
    ["react", "vue"]
  ),
  component(
    "pagination",
    "Pagination",
    "Pagination with page navigation, next and previous links.",
    ["react", "vue"]
  ),
  {
    // A provider, drawing nothing: its markup only, no style module.
    name: "direction",
    type: "registry:ui",
    title: "Direction",
    description:
      "A provider component that sets the text direction for your application.",
    files: (combination) =>
      combination.framework === "react" ||
      combination.framework === "vue" ||
      ported("direction", combination)
        ? [markupOf("direction", combination)]
        : undefined,
  },
  component("sonner", "Sonner", "An opinionated toast component for React.", [
    "react",
    "vue",
  ]),
  component(
    "toast",
    "Toast",
    "A succinct message that is displayed temporarily.",
    ["react", "vue"],
    // React Aria has no toast: its pages use Sonner. Angular has its own (`ui/toast.ts`).
    ["base", "ark", "ng", "reka", "uisdk", "kirana"]
  ),
  // The components Kirana Primitives has and no other headless library here does as one part:
  // the registry's own, in shadcn/ui's language, on the Kirana Primitives bases alone.
  component(
    "password-input",
    "Password Input",
    "An input for a password, with a button that shows what is typed.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "time-field",
    "Time Field",
    "A time typed part by part: hours, minutes and the day period.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "rating",
    "Rating",
    "A score chosen from a row of stars, whole or by halves.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "editable",
    "Editable",
    "Text that is pressed to edit in place, then kept or put back.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "steps",
    "Steps",
    "A task in numbered steps, with what is done and what is next.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "tags-input",
    "Tags Input",
    "A list of values typed one at a time, each a tag that can be removed.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "file-upload",
    "File Upload",
    "Files chosen with a button or dropped on an area, then listed.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "tree",
    "Tree",
    "Items in branches that open and close, chosen with the pointer or the keys.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "color-picker",
    "Color Picker",
    "A colour chosen on an area and sliders, or typed.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "tour",
    "Tour",
    "Steps that point at parts of the page one after another.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  // Composed from the registry's own parts, with no shadcn/ui original either: on the Kirana Primitives
  // bases, as the ten above.
  component(
    "segmented-control",
    "Segmented Control",
    "One value chosen from a few, always one chosen.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "copy-button",
    "Copy Button",
    "A button that copies a value to the clipboard and shows for a moment that it did.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "timeline",
    "Timeline",
    "An ordered list of events along a line, each with its marker, title and time.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "progress-circle",
    "Progress Circle",
    "Progress drawn as a ring, with its value in the middle.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "marquee",
    "Marquee",
    "Content that scrolls in a loop, by CSS alone, and stands still under reduced motion.",
    KIRANA_ONLY,
    ["kirana"]
  ),
  component(
    "resizable",
    "Resizable",
    "Accessible resizable panel groups and layouts with keyboard support.",
    ["react", "vue"]
  ),
  component(
    "carousel",
    "Carousel",
    "A carousel with motion and swipe built using Embla.",
    ["react", "vue"]
  ),
  component(
    "calendar",
    "Calendar",
    "A calendar component that allows users to select a date or a range of dates.",
    ["react", "vue"]
  ),
  component(
    "attachment",
    "Attachment",
    "Displays a file or image attachment with media, metadata, upload state, and actions.",
    ["react", "vue"]
  ),
  component(
    "bubble",
    "Bubble",
    "Displays conversational content in a message bubble. Supports variants, alignment, grouping, reactions, and collapsible content.",
    ["react", "vue"]
  ),
  component(
    "message",
    "Message",
    "Displays a message in a conversation, with optional avatar, header, footer, and alignment.",
    ["react", "vue"]
  ),
  // On every React base (shadcn/ui's library, Kirana Primitives' on Kirana Primitives), and on every
  // other framework's base over Kirana Primitives, whichever the base: Ark UI, Reka UI, Bits UI,
  // ui-sdk and ng-primitives have no message scroller. Solid on Ark UI is Solid 1's, which the
  // primitives' Solid adapter does not run on: its parts put the primitives' framework-free
  // controller on their own elements, through a binding of their own (`lib/solid/message-scroller.ts`).
  ((item) => ({
    ...item,
    files: (combination: Combination) => {
      const files = item.files(combination)
      return files && combination.framework === "solid" && !solid2(combination)
        ? [...files, "lib/solid/message-scroller.ts"]
        : files
    },
  }))(
    component(
      "message-scroller",
      "Message Scroller",
      "A chat scroll container that anchors turns, opens saved transcripts, follows streamed responses, loads history without jumping, and jumps to any message.",
      ALL
    )
  ),
  // React's parts draw on shadcn/ui's own package (`@shadcn/react/questionnaire`); every other
  // framework's on the same logic written once (`lib/questionnaire.ts`), through its binding.
  ((item) => ({
    ...item,
    files: (combination: Combination) => {
      const files = item.files(combination)
      if (!files || react(combination)) return files
      const binding =
        combination.framework === "vue"
          ? "lib/vue/questionnaire.ts"
          : combination.framework === "svelte"
            ? "lib/svelte/questionnaire.svelte.ts"
            : combination.framework === "solid"
              ? `${solidLib(combination)}/questionnaire.ts`
              : "lib/angular/questionnaire.ts"
      return [...files, "lib/questionnaire.ts", binding]
    },
  }))(
    component(
      "questionnaire",
      "Questionnaire",
      "A multi-step questionnaire with single-choice, multiple-choice, freeform, and skippable questions.",
      ALL
    )
  ),
  component(
    "code-block",
    "Code Block",
    "Displays code, terminal output and diffs with an optional header, line numbers and a copy button.",
    ["react", "vue"]
  ),
  component(
    "trace",
    "Trace",
    "The building block for reasoning, tool calls, sources and more.",
    ["react", "vue"]
  ),
  component(
    "label",
    "Label",
    "Renders an accessible label associated with a control.",
    ["react", "vue"]
  ),
  component(
    "separator",
    "Separator",
    "Visually or semantically separates content.",
    ["react", "vue"]
  ),
  component(
    "avatar",
    "Avatar",
    "An image element with a fallback for representing the user.",
    ["react", "vue"]
  ),
  component(
    "breadcrumb",
    "Breadcrumb",
    "Displays the path to the current resource using a hierarchy of links.",
    ["react", "vue"]
  ),
  component(
    "collapsible",
    "Collapsible",
    "An interactive component which expands and collapses a panel.",
    ["react", "vue"]
  ),
  component(
    "sheet",
    "Sheet",
    "Extends the Dialog to display content from an edge of the screen.",
    ["react", "vue"]
  ),
  component(
    "sidebar",
    "Sidebar",
    "A composable, themeable and customizable sidebar component.",
    ["react", "vue"]
  ),
  component(
    "skeleton",
    "Skeleton",
    "Shows a placeholder while content is loading.",
    ALL
  ),
  {
    name: "typeset",
    type: "registry:ui",
    title: "Typeset",
    description:
      "Styles for rendered markdown and other HTML you do not control, inside a typeset container.",
    // A stylesheet and the handle that gives it the design: the same for every framework.
    files: () => ["styles/typeset.css", "styles/typeset.styles.ts"],
  },
  component(
    "tooltip",
    "Tooltip",
    "A popup that displays information related to an element when it receives focus or is hovered.",
    ["react", "vue"]
  ),
  // The blocks, upstream's `registry/bases/<base>/blocks`: each one's title and description
  // `registry/blocks.ts`'s, its files read from its folder, on both React bases.
  ...BLOCKS.map((entry): Item => blockItem(entry.name)),
  // The charts, upstream's `registry/new-york-v4/charts`: one file each, its title and description
  // `registry/charts.ts`'s, on both React bases and on each other framework whose base has it.
  ...CHARTS.map((chart): Item => ({
    name: chart.name,
    type: "registry:block",
    title: chart.title,
    description: chart.description,
    files: (combination) => {
      if (react(combination)) {
        const file = `bases/${combination.bases}/charts/${chart.name}.tsx`
        // A React base being ported has a chart once its components do (`PORTING_BASES`).
        return PORTING_BASES.includes(combination.bases) &&
          !existsSync(join(REGISTRY, file))
          ? undefined
          : [file]
      }
      const file = `bases/${combination.bases}/charts/${chart.name}.${CHART_EXTENSIONS[combination.framework]}`
      return existsSync(join(REGISTRY, file))
        ? [
            file,
            // The chart's own parts, a file each on the other frameworks (React's file declares
            // them).
            ...localComponents(combination.bases, chart.name),
          ]
        : undefined
    },
  })),
]

/** Every item, each UI item gated for a base being ported (`gated`). */
export const ITEMS: Item[] = ALL_ITEMS.map(gated)

/**
 * The design system's files a project owns once they are written, by source, and where each
 * installs: the project's theme, beside `lib/kirana/` and not in it, since it is the project's to
 * edit. Kirana's format writes such a file where the project has none and never plans it again
 * (`owner: "project"`).
 */
export const PROJECT_FILES: Readonly<Record<string, string>> = {
  "core/brand.ts": "lib/brand.ts",
}

/**
 * Where a registry file lives in an installed project, relative to the registry's root for the
 * combination: markup and style modules in `ui/`, the design system in `lib/kirana/` and the
 * project's own theme beside it (`PROJECT_FILES`), a block's page and parts in `blocks/<name>/`
 * and `components/`, a chart and a docs demo in `components/`.
 */
export function installedPath(source: string): string {
  const owned = PROJECT_FILES[source]
  if (owned) return owned
  const base = /^bases\/[^/]+\/ui\/(.+)$/.exec(source)
  if (base) return `ui/${base[1]}`
  const style = /^styles\/(.+)$/.exec(source)
  if (style) return `ui/${style[1]}`
  const core = /^(core|lib)\/(.+)$/.exec(source)
  if (core) return `lib/kirana/${core[2]}`
  const icon = /^icons\/(.+)$/.exec(source)
  if (icon) return `lib/kirana/icons/${icon[1]}`
  const blockPart = /^bases\/[^/]+\/blocks\/[^/]+\/components\/(.+)$/.exec(
    source
  )
  if (blockPart) return `components/${blockPart[1]}`
  // A chart is one component, as upstream's install into `components/`.
  const chart = /^bases\/[^/]+\/charts\/(.+)$/.exec(source)
  if (chart) return `components/${chart[1]}`
  // So is a docs demo, as upstream's examples (`registry:example`), and the frame upstream's
  // `-example` pages share (its `example` item).
  const demo = /^bases\/[^/]+\/(?:examples|components)\/(.+)$/.exec(source)
  if (demo) return `components/${demo[1]}`
  const block = /^bases\/[^/]+\/blocks\/(.+)$/.exec(source)
  if (block) return `blocks/${block[1]}`
  throw new Error(`No place for ${source} in an installed project.`)
}
