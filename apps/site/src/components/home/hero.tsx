/**
 * The home page's hero: the headline with its second thought in grey and the ways in under it,
 * then one field with what a project gets on a pane in front of it: the command, which can be
 * copied, the file it writes on the chosen framework, and the import, which is the same on every
 * one. The frameworks are a row of tiles on the field; choosing one changes the file.
 */
import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { css, props as styleProps } from "@kirana-style/core"

import { live } from "@/components/page/hue"
import { Rail } from "@/components/page/rail"
import { CopyPrompt } from "@/components/copy-prompt"
import { CreateCta, SecondaryCta } from "@/components/cta"
import { DISPLAY, SERIF } from "@/components/kirana-type"
import { breakpoint, fontFamily, space } from "@workspace/registry/core/scales"
import {
  pane,
  field,
  tone,
  PANE,
  TILE_RIM,
  corner,
} from "@workspace/docs-ui/kit/bloom.ts"
import { CopyMark, useCopied } from "@workspace/docs-ui/kit/copy-mark.tsx"
import { font, theme } from "@workspace/registry/core/tokens"
import angularLogo from "@workspace/docs-ui/brands/angular.svg?url"
import reactDark from "@workspace/docs-ui/brands/react_dark.svg?url"
import reactLight from "@workspace/docs-ui/brands/react_light.svg?url"
import solidLogo from "@workspace/docs-ui/brands/solidjs.svg?url"
import svelteLogo from "@workspace/docs-ui/brands/svelte.svg?url"
import vueLogo from "@workspace/docs-ui/brands/vue.svg?url"
import { FRAMEWORKS as VARIANT_FRAMEWORKS } from "@/lib/variants"

/** "Kirana Primitives, Base UI and React Aria": a list as the page reads it. */
const LIST = new Intl.ListFormat("en", { type: "conjunction" })

/** Each framework's title on its mark: the framework and its bases, in the variants' order. */
const titleOf = (id: string) => {
  const framework = VARIANT_FRAMEWORKS.find((each) => each.id === id)!
  return `${framework.label}: ${LIST.format(framework.variants.map((variant) => variant.base))}`
}

/**
 * The frameworks, wired from the engine, each titled with its bases (`lib/variants.ts`).
 * Frameworks only: a meta-framework is its framework's (Next.js and TanStack Start are React, Nuxt
 * is Vue), and a build tool (Vite) belongs to none.
 */
const FRAMEWORKS = [
  {
    title: titleOf("react"),
    url: "https://react.dev",
    route: { light: reactLight, dark: reactDark },
  },
  { title: titleOf("vue"), url: "https://vuejs.org", route: vueLogo },
  { title: titleOf("svelte"), url: "https://svelte.dev", route: svelteLogo },
  { title: titleOf("solid"), url: "https://www.solidjs.com", route: solidLogo },
  { title: titleOf("angular"), url: "https://angular.dev", route: angularLogo },
] as const

/** Each framework's name under its mark. */
const NAMES = ["React", "Vue", "Svelte", "Solid", "Angular"] as const

/** Where `ui add button` writes on each framework, by the project's alias, in `NAMES`' order. */
const FILES = [
  "@/components/ui/button.tsx",
  "@/components/ui/button/index.ts",
  "@/components/ui/button/index.ts",
  "@/components/ui/button.tsx",
  "@/components/ui/button.ts",
] as const

/** The command a project runs, the same on every framework. */
const COMMAND = "npx kirana-style ui add button"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

const styles = {
  hero: css({ position: "relative" }),
  inner: css({
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: { base: space[10], [breakpoint.md]: space[12] },
    paddingInline: { base: space[5], [breakpoint.md]: space[10] },
    paddingBlockStart: { base: space[10], [breakpoint.md]: space[16] },
    paddingBlockEnd: { base: space[12], [breakpoint.md]: space[20] },
  }),
  top: css({ display: "grid", gap: space[6], justifyItems: "start" }),
  label: css({
    display: "inline-flex",
    alignItems: "center",
    gap: space["2.5"],
    margin: 0,
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    lineHeight: "1.45",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    color: theme.mutedForeground,
  }),
  bud: css({ width: "0.75rem", height: "0.75rem", borderRadius: corner(0.25) }),
  title: css({
    margin: 0,
    fontFamily: SERIF,
    fontSize: DISPLAY.display1.fontSize,
    lineHeight: DISPLAY.display1.lineHeight,
    letterSpacing: DISPLAY.display1.letterSpacing,
    fontWeight: 500,
    color: theme.foreground,
  }),
  // The second thought of the headline, in grey, on a line of its own.
  titleAccent: css({
    display: "block",
    fontStyle: "normal",
    color: theme.mutedForeground,
  }),
  lede: css({
    margin: 0,
    maxWidth: "38rem",
    fontSize: DISPLAY.lede.fontSize,
    lineHeight: DISPLAY.lede.lineHeight,
    color: theme.mutedForeground,
    textWrap: "pretty",
  }),
  actions: css({
    display: "flex",
    flexWrap: "wrap",
    gap: space[3],
    marginBlockStart: space[2],
  }),

  // The field: the pane with the command, and the frameworks as tiles beside it.
  figure: css({
    display: "grid",
    alignItems: "center",
    gap: { base: space[6], [breakpoint.lg]: space[10] },
    margin: 0,
    padding: { base: space[5], [breakpoint.md]: space[12] },
    borderRadius: { base: corner(1.25), [breakpoint.md]: corner(1.75) },
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.lg]: "minmax(0, 3fr) minmax(0, 2fr)",
    },
  }),
  window: css({
    minWidth: 0,
    borderRadius: corner(1),
    fontFamily: fontFamily.mono,
    fontSize: { base: "0.75rem", [breakpoint.md]: "0.875rem" },
    lineHeight: "1.7",
    textAlign: "start",
  }),
  bar: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[3],
    paddingInline: space[4],
    paddingBlock: space["2.5"],
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: PANE.rim,
    fontFamily: font.sans,
    fontSize: "0.8125rem",
    fontWeight: 500,
    color: tone.ink,
  }),
  barNote: css({ fontWeight: 400, color: tone.quiet }),
  lines: css({
    display: "grid",
    gap: "0.125rem",
    paddingInline: space[4],
    paddingBlock: space[4],
    overflowWrap: "anywhere",
  }),
  command: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[2],
  }),
  copy: css({
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: "1.75rem",
    height: "1.75rem",
    marginBlock: "-0.125rem",
    borderStyle: "none",
    borderRadius: corner(0.4375),
    backgroundColor: { base: "transparent", ":hover": PANE.inner },
    color: { base: tone.quiet, ":hover": tone.ink },
    cursor: "pointer",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineColor: live,
  }),
  prompt: css({ color: tone.faint, userSelect: "none" }),
  plus: css({ color: live }),
  quiet: css({ color: tone.quiet }),
  foot: css({
    display: "grid",
    gap: "0.125rem",
    paddingInline: space[4],
    paddingBlock: space[4],
    borderBlockStartWidth: "1px",
    borderBlockStartStyle: "solid",
    borderBlockStartColor: PANE.rim,
    overflowWrap: "anywhere",
  }),
  footNote: css({
    fontFamily: font.sans,
    fontSize: "0.75rem",
    color: tone.quiet,
  }),

  frameworks: css({
    display: "grid",
    gap: space[2],
    gridTemplateColumns: {
      base: "repeat(2, minmax(0, 1fr))",
      [breakpoint.sm]: "repeat(5, minmax(0, 1fr))",
      [breakpoint.lg]: "repeat(2, minmax(0, 1fr))",
    },
  }),
  // A framework is a tile on the field, and a control: it puts its file in the pane.
  framework: css({
    display: "flex",
    alignItems: "center",
    gap: space["2.5"],
    minHeight: "3rem",
    paddingInline: space["3.5"],
    borderStyle: "none",
    borderRadius: corner(0.75),
    // At rest a tile is glass on the field; the chosen one is the pane's solid white, in its rim.
    backgroundColor: `color-mix(in oklab, ${PANE.fill} 58%, transparent)`,
    boxShadow: "none",
    fontFamily: font.sans,
    fontSize: "0.9375rem",
    fontWeight: 500,
    color: tone.ink,
    cursor: "pointer",
    translate: { base: "0 0", ":hover": "0 -2px" },
    transitionProperty: "translate, background-color, box-shadow",
    transitionDuration: { base: "200ms", [REDUCED]: "0s" },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: live,
  }),
  frameworkOn: css({
    backgroundColor: PANE.fill,
    boxShadow: TILE_RIM,
  }),
  // The chosen framework's mark, at the tile's end.
  chosen: css({
    marginInlineStart: "auto",
    width: "0.4375rem",
    height: "0.4375rem",
    borderRadius: "50%",
    backgroundColor: live,
    opacity: 0,
    scale: "0.6",
    transitionProperty: "opacity, scale",
    transitionDuration: { base: "200ms", [REDUCED]: "0s" },
    transitionTimingFunction: "cubic-bezier(0.23, 1, 0.32, 1)",
  }),
  chosenOn: css({ opacity: 1, scale: "1" }),
  logo: css({ width: "1.25rem", height: "1.25rem", flexShrink: 0 }),
  // A mark sits on a small tile of its own, so a dark mark is read on the glass too.
  logoTile: css({
    display: "grid",
    placeItems: "center",
    width: "1.75rem",
    height: "1.75rem",
    borderRadius: corner(0.4375),
    backgroundColor: PANE.fill,
  }),
}

/** What a project gets: the command, the file on the chosen framework, the one import. */
function Figure() {
  const [chosen, setChosen] = useState(0)
  const [copied, copy] = useCopied()
  return (
    <figure sx={[field.base, field.ember, styles.figure]} data-card="">
      <div sx={[pane, styles.window]}>
        <div sx={styles.bar}>
          ~/app
          <span sx={styles.barNote}>{NAMES[chosen]}</span>
        </div>
        <div sx={styles.lines}>
          <span sx={styles.command}>
            <span>
              <span sx={styles.prompt}>$ </span>
              {COMMAND}
            </span>
            <button
              type="button"
              aria-label="Copy the command"
              sx={styles.copy}
              onClick={() => copy(COMMAND)}
            >
              <CopyMark copied={copied} />
            </button>
          </span>
          <span>
            <span sx={styles.plus}>+ </span>
            {FILES[chosen]}
          </span>
        </div>
        <div sx={styles.foot}>
          <span>
            <span sx={styles.quiet}>import</span> {"{ Button }"}{" "}
            <span sx={styles.quiet}>from</span>{" "}
            &quot;@/components/ui/button&quot;
          </span>
          <span sx={styles.footNote}>The same import on every framework.</span>
        </div>
      </div>
      <div sx={styles.frameworks} role="group" aria-label="Framework">
        {FRAMEWORKS.map((framework, index) => {
          const on = index === chosen
          const route =
            typeof framework.route === "string"
              ? framework.route
              : framework.route.light
          return (
            <button
              key={framework.url}
              type="button"
              title={framework.title}
              aria-pressed={on}
              sx={[styles.framework, on ? styles.frameworkOn : null]}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setChosen(index)
              }}
              onFocus={() => setChosen(index)}
              onClick={() => setChosen(index)}
            >
              <span sx={styles.logoTile}>
                <img src={route} alt="" sx={styles.logo} />
              </span>
              {NAMES[index]}
              <span
                sx={[styles.chosen, on ? styles.chosenOn : null]}
                aria-hidden="true"
              />
            </button>
          )
        })}
      </div>
    </figure>
  )
}

export function Hero() {
  return (
    <header sx={styles.hero}>
      <Rail sx={styles.inner}>
        <div sx={styles.top}>
          <p sx={styles.label}>
            <span
              sx={[field.base, field.dawn, styles.bud]}
              aria-hidden="true"
            />
            Components, for you and your agent
          </p>
          <h1 sx={styles.title}>
            A design system your agent builds with,
            <em sx={styles.titleAccent}>and drives.</em>
          </h1>
          <p sx={styles.lede}>
            shadcn/ui&apos;s components, blocks and styles for React, Vue,
            Svelte, Solid and Angular, on the headless library you already use.
            Kirana&apos;s compiler checks every style an agent writes.
          </p>
          <div sx={styles.actions}>
            <CreateCta>Create a project</CreateCta>
            <SecondaryCta
              render={
                <Link
                  to="/docs/$"
                  params={{ _splat: "installation" }}
                  {...styleProps()}
                />
              }
            >
              Get started
            </SecondaryCta>
            <CopyPrompt pill />
          </div>
        </div>
        <Figure />
      </Rail>
    </header>
  )
}
