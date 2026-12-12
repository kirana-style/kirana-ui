/**
 * The frame the site's pages outside the docs share, as the Kirana site's `page.tsx`: the page
 * names its scene once (its colourway and its hue), the header and the footer, a hero with the
 * page's own picture on a pane in front of a field beside the words (`hero-art.tsx`), and numbered
 * chapters below (`chapter.tsx`), the headlines in Geist with the second thought in grey. Not the docs layout: these
 * pages are the project's, read once, not looked up.
 */
import { css } from "@kirana-style/core"

import { DISPLAY, SERIF } from "@/components/kirana-type"
import { SCENES } from "@/components/header/nav"
import type { SceneId } from "@/components/header/nav"
import { ScenePixels } from "@/components/scenery/scene-pixels"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { breakpoint, fontFamily, space } from "@workspace/registry/core/scales"
import { theme } from "@workspace/registry/core/tokens"

import { Chapter } from "./chapter"
import { hues } from "./hue"
import { Rail } from "./rail"
import { SceneProvider, useScene } from "./scene-context"
import { corner } from "@workspace/docs-ui/kit/bloom.ts"

const styles = {
  // Only carries the hue: the header stays sticky against the page.
  page: css({ display: "contents" }),
  hero: css({
    position: "relative",
    overflow: "hidden",
  }),
  heroRail: css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }),
  // With a picture: the words and the field side by side from `lg`.
  heroWithArt: css({
    alignItems: "center",
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.lg]: "minmax(0, 1fr) minmax(0, 1fr)",
    },
  }),
  innerWithArt: css({
    maxWidth: { [breakpoint.lg]: "none", [breakpoint.xl]: "none" },
  }),
  artBox: css({
    position: "relative",
    isolation: "isolate",
    display: "grid",
    placeItems: "center",
    overflow: "hidden",
    minHeight: { base: "16rem", [breakpoint.lg]: "22rem" },
    marginInline: { base: space[5], [breakpoint.md]: space[10] },
    marginBlockEnd: { base: space[8], [breakpoint.lg]: 0 },
    marginInlineStart: { [breakpoint.lg]: 0 },
    padding: { base: space[5], [breakpoint.md]: space[8] },
    borderRadius: { base: corner(1.25), [breakpoint.md]: corner(1.75) },
  }),
  artField: css({ position: "absolute", inset: 0, zIndex: -1 }),
  art: css({ display: "grid", justifyItems: "center", width: "100%" }),
  inner: css({
    position: "relative",
    display: "grid",
    gap: space[6],
    justifyItems: "start",
    // The words keep to the half the scene leaves them.
    maxWidth: {
      [breakpoint.lg]: "min(37rem, 50%)",
      [breakpoint.xl]: "min(37rem, 46%)",
    },
    paddingInline: { base: space[5], [breakpoint.md]: space[10] },
    paddingBlockStart: { base: space[14], [breakpoint.md]: space[24] },
    paddingBlockEnd: { base: space[8], [breakpoint.lg]: space[24] },
  }),
  label: css({
    display: "inline-flex",
    alignItems: "center",
    gap: space["2.5"],
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    lineHeight: "1.45",
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: theme.foreground,
  }),
  pixel: css({
    width: "0.75rem",
    height: "0.75rem",
    borderRadius: corner(0.25),
  }),
  title: css({
    fontFamily: SERIF,
    fontSize: DISPLAY.display2.fontSize,
    lineHeight: DISPLAY.display2.lineHeight,
    letterSpacing: DISPLAY.display2.letterSpacing,
    fontWeight: 500,
    textWrap: "balance",
  }),
  // The second thought of a headline, in grey.
  accent: css({ fontStyle: "normal", color: theme.mutedForeground }),
  lede: css({
    fontSize: DISPLAY.lede.fontSize,
    lineHeight: DISPLAY.lede.lineHeight,
    color: theme.mutedForeground,
    textWrap: "pretty",
  }),
  actions: css({ display: "flex", flexWrap: "wrap", gap: space[3] }),
  section: css({
    scrollMarginBlockStart: "4rem",
  }),
  sectionInner: css({
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: { base: space[8], [breakpoint.md]: space[12] },
    paddingInline: { base: space[5], [breakpoint.md]: space[10] },
    paddingBlock: { base: space[14], [breakpoint.md]: space[20] },
  }),
}

/** The header, the page, the footer, all in the scene's hue. */
export function Page({
  scene,
  children,
}: {
  scene: SceneId
  children: React.ReactNode
}) {
  return (
    <SceneProvider value={scene}>
      <div sx={[styles.page, hues[SCENES[scene].hue]]}>
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
      </div>
    </SceneProvider>
  )
}

export function PageHero({
  label,
  title,
  lede,
  actions,
  art,
}: {
  /** The page's picture: a pane, shown on a field in the page's colourway beside the words. */
  art?: React.ReactNode
  /** The page's name, above its headline. */
  label: string
  title: React.ReactNode
  lede?: React.ReactNode
  actions?: React.ReactNode
}) {
  const scene = useScene()
  return (
    <header sx={styles.hero}>
      <Rail sx={[styles.heroRail, art ? styles.heroWithArt : null]}>
        <div sx={[styles.inner, art ? styles.innerWithArt : null]}>
          <p sx={styles.label}>
            <ScenePixels scene={scene} sx={styles.pixel} />
            {label}
          </p>
          <h1 sx={styles.title}>{title}</h1>
          {lede ? <p sx={styles.lede}>{lede}</p> : null}
          {actions ? <div sx={styles.actions}>{actions}</div> : null}
        </div>
        {art ? (
          <div sx={styles.artBox}>
            <ScenePixels scene={scene} sx={styles.artField} />
            <div sx={styles.art} aria-hidden="true">
              {art}
            </div>
          </div>
        ) : null}
      </Rail>
    </header>
  )
}

/** The one word of a page's headline set in italic, in the design's primary colour. */
export function Accent({ children }: { children: React.ReactNode }) {
  return <em sx={styles.accent}>{children}</em>
}

export function PageSection({
  id,
  number,
  label,
  title,
  lede,
  children,
}: {
  id?: string
  /** The chapter's number on its page: "01". */
  number?: string
  /** The chapter's name, in two or three words. */
  label?: React.ReactNode
  title?: React.ReactNode
  lede?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <section id={id} sx={styles.section}>
      <Rail sx={styles.sectionInner}>
        {title ? (
          <Chapter number={number} label={label} title={title} lede={lede} />
        ) : null}
        {children}
      </Rail>
    </section>
  )
}
