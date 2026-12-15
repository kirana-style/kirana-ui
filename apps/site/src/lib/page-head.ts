/**
 * What a page says of itself in its `<head>`: its title and description, the one address it is
 * known by, and the card a link to it shows where it is shared. Every page that has a route of its
 * own gives these (`scripts/sitemap.ts` fails the build on one that does not); what they all share
 * is the root's (`shareMeta`).
 */
import { SITE } from "@workspace/create/site.ts"
import { SITE_NAME } from "@workspace/shell/head"

/** The words the Blocks and the Charts pages open with, and say of themselves. */
export const DESCRIPTIONS = {
  blocks:
    "Clean, modern building blocks, in every style and on every base. Install them into your project with kirana-style ui or shadcn/ui's CLI.",
  charts:
    "A collection of ready-to-use chart components built with TanStack Charts. From basic charts to rich data displays, in every style and on every base.",
}

/** The share cards, one a section: `public/share/<name>.jpg`, drawn by `scripts/share-cards.ts`. */
export type ShareCard =
  | "home"
  | "docs"
  | "components"
  | "primitives"
  | "ai"
  | "blocks"
  | "charts"
  | "create"
  | "typeset"

/** What every page's card has in common. */
export const shareMeta = [
  { property: "og:site_name", content: SITE_NAME },
  { property: "og:type", content: "website" },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { name: "twitter:card", content: "summary_large_image" },
]

export function pageHead({
  title,
  description,
  path,
  card = "home",
}: {
  title: string
  description: string
  /** The page's own path, with no query: what it is known by whatever it was opened with. */
  path: string
  card?: ShareCard
}) {
  const url = `${SITE}${path}`
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: `${SITE}/share/${card}.jpg` },
    ],
    links: [{ rel: "canonical", href: url }],
  }
}

/** The card of a docs page, by the section its path is in. */
export function docsCard(href: string): ShareCard {
  const section = /^\/docs\/(components|primitives|ai)(?:\/|$)/.exec(href)?.[1]
  return (section as ShareCard | undefined) ?? "docs"
}
