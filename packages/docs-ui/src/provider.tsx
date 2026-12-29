/**
 * What the Markdown parts need from the app, handed down once: how to render a link (an app's
 * router decides what a docs href maps to), the site's pages, and where an item's preview and code
 * are served. Keeps every docs-ui component free of app imports.
 */
import { createContext, useContext } from "react"
import type { NavGroup, PageMeta } from "@kirana-docs/core/types"
import type { Sx } from "@workspace/registry/lib/sx"

export type LinkComponent = React.ComponentType<
  {
    href: string
    sx?: Sx
    children?: React.ReactNode
  } & Omit<React.ComponentProps<"a">, "href" | "sx" | "children">
>

export type DocsConfig = {
  Link: LinkComponent
  nav: readonly NavGroup[]
  pages: readonly PageMeta[]
  /**
   * A logo for a docs page, if it has one — a framework's or a bundler's. The
   * sidebar and links in tables show it beside the page's name.
   */
  pageIcon?: (href: string, size?: string) => React.ReactNode
  /**
   * Where an item's live preview is served, for `<!-- ::preview item="…" -->`: a page that shows
   * the item alone, framed on the docs page, in a combination when the page names one. Without
   * it, the embed says it has no preview.
   */
  previewSrc?: (item: string, combination?: string) => string
  /**
   * What a preview's address adds once the page has hydrated (`preset=…`): the design the page's
   * URL names, or the page's own for its frames while the reader has none. Read in the browser only.
   */
  frameQuery?: () => string
  /**
   * The framework-and-base pairs a component can be shown in (`{ id: "react/base", label: "Base
   * UI" }`), in the order they are shown. A tab group whose headings are their labels follows
   * the reader's choice.
   */
  combinations?: readonly DocsCombination[]
  /**
   * Of the combinations an item has (their ids), the one shown while the reader has chosen none.
   * Default: the first.
   */
  defaultCombination?: (ids: readonly string[]) => string | undefined
  /** Where an item's registry document is served, for the code panel (`::component-code`). */
  registryItem?: (name: string) => string
  /** Which of an item's flattened builds the code panel shows (the design's style). */
  codeStyle?: string
  /**
   * Where a demo's code is served, as a project writes it, for the panel under its preview
   * (`{ "<framework>/<base>": source | { <icon library>: source } }`). Without it, a preview
   * shows no code.
   */
  demoCode?: (item: string) => string
  /** Which icon library's code a demo that draws icons shows (the design's). */
  iconLibrary?: string
  /** The page on right to left, which a right-to-left demo's code links. */
  rtlGuide?: string
}

/**
 * A framework and base a page can show: its id (`vue/reka`), its label in a tab group (`Vue · Reka
 * UI`), and, for the page's base switch, its framework and its base's own name.
 */
export type DocsCombination = {
  id: string
  label: string
  framework?: { id: string; label: string } | undefined
  base?: string | undefined
}

const Context = createContext<DocsConfig | null>(null)

export function DocsProvider({
  value,
  children,
}: {
  value: DocsConfig
  children: React.ReactNode
}) {
  return <Context value={value}>{children}</Context>
}

export function useDocs(): DocsConfig {
  const value = useContext(Context)
  if (!value) throw new Error("docs-ui: wrap the docs in <DocsProvider>")
  return value
}
