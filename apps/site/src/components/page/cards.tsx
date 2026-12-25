/**
 * The project pages' cards: a grid, and a card. A card with a glyph opens with a band of field
 * in its own colourway, the glyph on a tile in it; a card without one, in a long list, is a
 * quiet tile. A card that leads somewhere rises a step under the pointer.
 */
import { css } from "@kirana-style/core"

import { DocsLink } from "@/components/docs-link"
import {
  breakpoint,
  fontFamily,
  fontSize,
  fontWeight,
  space,
} from "@workspace/registry/core/scales"
import { theme } from "@workspace/registry/core/tokens"
import { pane, field, wayOf, corner } from "@workspace/docs-ui/kit/bloom.ts"
import { Icon } from "@workspace/shell/icon"
import type { IconProps } from "@workspace/shell/icon"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

const styles = {
  grid: css({
    display: "grid",
    gap: { base: space[3], [breakpoint.md]: space[4] },
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.md]: "repeat(2, minmax(0, 1fr))",
      [breakpoint.lg]: "repeat(var(--cols, 3), minmax(0, 1fr))",
    },
  }),
  // A card with a glyph: a band of field across its top, run out into the card's own ground,
  // with the glyph on a tile in the band.
  card: css({
    position: "relative",
    display: "grid",
    alignContent: "start",
    overflow: "hidden",
    borderRadius: corner(1.25),
    boxShadow: `inset 0 0 0 1px ${theme.border}`,
    backgroundColor: theme.background,
    textDecorationLine: "none",
    color: theme.foreground,
    translate: { base: "0 0", ":is(a):hover": "0 -3px" },
    transitionProperty: "translate",
    transitionDuration: { base: "260ms", [REDUCED]: "0s" },
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  }),
  // A card with no glyph, in a long list: a quiet tile.
  plain: css({
    boxShadow: "none",
    backgroundColor: theme.muted,
  }),
  band: css({
    display: "block",
    height: "6.5rem",
    maskImage: "linear-gradient(#000 30%, transparent 100%)",
  }),
  tile: css({
    position: "absolute",
    insetBlockStart: space[5],
    insetInlineStart: space[5],
    display: "grid",
    placeItems: "center",
    width: "2.5rem",
    height: "2.5rem",
    borderRadius: corner(0.75),
  }),
  body: css({
    position: "relative",
    display: "grid",
    alignContent: "start",
    justifyItems: "start",
    gap: space[2],
    padding: space[5],
  }),
  // Up into the foot of the band, where it has already run out.
  bodyOnBand: css({ marginBlockStart: `calc(${space[8]} * -1)` }),
  title: css({
    fontSize: "1.1875rem",
    lineHeight: "1.35",
    fontWeight: fontWeight.medium,
    letterSpacing: "-0.02em",
  }),
  meta: css({
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    color: theme.mutedForeground,
  }),
  text: css({
    fontSize: fontSize.sm,
    lineHeight: "1.65",
    color: theme.mutedForeground,
    textWrap: "pretty",
  }),
}

export function CardGrid({
  cols = 3,
  children,
}: {
  cols?: 2 | 3 | 4
  children: React.ReactNode
}) {
  return (
    <div sx={styles.grid} style={{ "--cols": cols } as React.CSSProperties}>
      {children}
    </div>
  )
}

export function Card({
  icon,
  title,
  meta,
  href,
  children,
}: {
  icon?: IconProps["icon"] | undefined
  title: React.ReactNode
  meta?: React.ReactNode
  href?: string | undefined
  children?: React.ReactNode
}) {
  const name = typeof title === "string" ? title : ""
  const body = (
    <>
      {icon ? (
        <>
          <span
            aria-hidden="true"
            sx={[field.base, wayOf(name), styles.band]}
          />
          <span sx={[pane, styles.tile]} aria-hidden="true">
            <Icon icon={icon} size="1.125rem" />
          </span>
        </>
      ) : null}
      <span sx={[styles.body, icon ? styles.bodyOnBand : null]}>
        <span sx={styles.title}>{title}</span>
        {meta ? <span sx={styles.meta}>{meta}</span> : null}
        {children ? <span sx={styles.text}>{children}</span> : null}
      </span>
    </>
  )
  const look = [styles.card, icon ? null : styles.plain]
  return href ? (
    <DocsLink href={href} sx={look} data-card="">
      {body}
    </DocsLink>
  ) : (
    <div sx={look} data-card="">
      {body}
    </div>
  )
}
