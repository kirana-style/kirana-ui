/**
 * What ui.kirana.style adds to the docs frame it installs (`components/docs`): Bloom's marks and
 * colours, given to the frame's own places for them, and which tabs a page stands in. Each tab has
 * a colourway by its place in the list: its bud in the bar, the sidebar's labels, the current
 * page's mark, the lead of the breadcrumb. Corners are `corner()`, so they follow the design the
 * reader chose.
 */
import type { ReactNode } from "react"
import { css } from "@kirana-style/core"
import ArrowLeft01Icon from "@hugeicons/core-free-icons/ArrowLeft01Icon"
import ArrowRight01Icon from "@hugeicons/core-free-icons/ArrowRight01Icon"
import ChatGptIcon from "@hugeicons/core-free-icons/ChatGptIcon"
import ClaudeIcon from "@hugeicons/core-free-icons/ClaudeIcon"
import { sectionOf, tabFor } from "@kirana-docs/react/navigation"
import type { LinkedTab } from "@kirana-docs/react/navigation"
import { useDocs } from "@kirana-docs/react/provider"
import { accent, accents, tint } from "@workspace/docs-ui/accent.ts"
import {
  PANE,
  corner,
  field,
  inkSoft,
  pane,
} from "@workspace/docs-ui/kit/bloom.ts"
import type { Colourway } from "@workspace/docs-ui/kit/bloom.ts"
import { fontWeight, space } from "@workspace/registry/core/scales"
import { alpha, radius, theme } from "@workspace/registry/core/tokens"
import { Icon } from "@workspace/shell/icon"

import type { Assistant } from "@/components/docs/page-actions"
import { CHROMES } from "@/components/docs-config"
import type { DocsTab } from "@/components/docs-config"

const styles = {
  // Each section's mark: a small field in the section's own colourway.
  tabBud: css({
    width: "0.625rem",
    height: "0.625rem",
    borderRadius: corner(0.1875),
    flexShrink: 0,
  }),
  // The mark of the page a reader is on: the same bud, smaller, in place of the frame's own.
  rowBud: css({ borderRadius: corner(0.1875) }),
  crumbBud: css({
    width: "0.75rem",
    height: "0.75rem",
    borderRadius: corner(0.25),
  }),
  // What the site is of, beside its name, in small capitals as its other small labels are.
  badge: css({
    display: "block",
    fontSize: "0.5625rem",
    lineHeight: "0.875rem",
    fontWeight: fontWeight.bold,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  }),
  // The sheet keeps the room the site's sheets have between their parts.
  sheet: css({ gap: "1rem" }),
  // In the phone's menu, the section a reader is in is washed with the accent, and each section
  // has its glyph on a tile of the same.
  switcher: css({
    backgroundColor: { base: tint(8), ":hover": tint(12) },
  }),
  switchIcon: css({
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: space[7],
    height: space[7],
    borderRadius: radius.md,
    backgroundColor: tint(14),
    color: accent.base,
  }),
  // The search palette is a pane: six pixels of glass round it, a hairline of light, one fall.
  searchDialog: css({
    borderRadius: corner(1),
    boxShadow: `0 0 0 6px ${PANE.glass}, 0 0 0 7px ${PANE.edge}, 0 24px 60px -24px rgb(0 0 0 / 0.45)`,
  }),
  // A group's name in the palette, in the site's small capitals.
  searchHeading: css({
    fontSize: "0.6875rem",
    fontWeight: fontWeight.semibold,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
  }),
  // The width control: a quiet square that takes the accent while the page is wide.
  widthToggle: css({
    width: space[8],
    height: space[8],
    borderRadius: radius.lg,
    borderColor: { base: theme.border, '[aria-pressed="true"]': tint(45) },
    backgroundColor: {
      base: theme.background,
      ":hover": alpha.muted50,
      '[aria-pressed="true"]': tint(12),
    },
    color: {
      base: theme.mutedForeground,
      ":hover": theme.foreground,
      '[aria-pressed="true"]': accent.base,
    },
  }),
  // A field is placed in the flow; the table of contents' mark stands beside its list.
  tocMark: css({ position: "absolute" }),
  // The pager's tile is a field in the section's colourway, with a pane on it for the arrow.
  pagerChip: css({
    width: "3.5rem",
    height: "3.5rem",
    borderRadius: corner(0.75),
  }),
  pagerTile: css({
    display: "grid",
    placeItems: "center",
    width: "1.75rem",
    height: "1.75rem",
    borderRadius: corner(0.5),
  }),
}

/** A colourway a tab, in the tabs' order: neighbours never share one. */
const TAB_WAYS = [
  "orchid",
  "lagoon",
  "azure",
  "ember",
  "citrus",
] as const satisfies readonly Colourway[]

/** A tab's colourway, by its place among the tabs it stands with. */
function wayOf(id: string | undefined): Colourway {
  const place = CHROMES.map(({ tabs }) =>
    tabs.findIndex((tab) => tab.id === id)
  ).find((index) => index >= 0)
  return TAB_WAYS[(place ?? 0) % TAB_WAYS.length]!
}

const TABS: readonly DocsTab[] = CHROMES.flatMap(({ tabs }) => tabs)

/** A tab's bud, for the bar. */
export function tabMark(tab: LinkedTab): ReactNode {
  return (
    <span
      sx={[field.base, field[wayOf(tab.id)], styles.tabBud]}
      aria-hidden="true"
    />
  )
}

/** A tab's glyph on its tile, for the switcher in the phone's menu. */
export function switcherMark(tab: LinkedTab): ReactNode {
  const own = TABS.find((entry) => entry.id === tab.id)
  return own ? (
    <span sx={styles.switchIcon}>
      <Icon icon={own.icon} size="0.875rem" />
    </span>
  ) : null
}

/** The pane on a pager's tile, with its arrow. */
export function pagerTile(side: "previous" | "next"): ReactNode {
  return (
    <span sx={[pane, styles.pagerTile]}>
      <Icon
        icon={side === "previous" ? ArrowLeft01Icon : ArrowRight01Icon}
        size="0.875rem"
      />
    </span>
  )
}

/**
 * What a page stands in, by its address: its tabs and the badge beside the logo (`CHROMES`), the
 * tab it is in, and that tab's colours for the frame.
 */
export function useDocsFrame(current: string) {
  const { pages } = useDocs()
  const section = sectionOf(pages, current)
  const chrome =
    CHROMES.find(({ tabs }) =>
      tabs.some((tab) => section && tab.sections.includes(section))
    ) ?? CHROMES[0]
  const tab = tabFor(chrome.tabs, section)
  const way = wayOf(tab?.id)
  return {
    tabs: chrome.tabs,
    badge: <span sx={styles.badge}>{chrome.badge}</span>,
    tab,
    labelSx: inkSoft[way],
    markSx: [field.base, field[way], styles.rowBud],
    crumbSx: [field.base, field[way], styles.crumbBud],
    pagerTileSx: [field.base, field[way], styles.pagerChip],
    tocMarkSx: [field.base, field[way], styles.tocMark],
  }
}

/** The frame's own look, the same on every tab. The menu is drawn outside the frame, so it takes the accent itself. */
export const FRAME_LOOK = {
  sx: accents.neutral,
  sheetSx: [accents.neutral, styles.sheet],
  switcherSx: styles.switcher,
}

export const widthToggleSx = styles.widthToggle

/** The search palette's own look, in the docs and in the site's header. */
export const SEARCH_LOOK = {
  dialogSx: styles.searchDialog,
  headingSx: styles.searchHeading,
}

/** The assistants a page's menu opens it in, each with its logo. */
export const ASSISTANTS: readonly Assistant[] = [
  {
    name: "ChatGPT",
    href: "https://chatgpt.com/?q=",
    icon: <Icon icon={ChatGptIcon} size="1rem" />,
  },
  {
    name: "Claude",
    href: "https://claude.ai/new?q=",
    icon: <Icon icon={ClaudeIcon} size="1rem" />,
  },
]
