/**
 * The page a new project starts with, and what it needs: the design system shown as it was
 * installed (a title in the heading font, the body font under it, soft glows of the primary and
 * a chart colour, three first steps each with an icon, every colour as a strip of dots), links
 * to the site's docs, to Kirana and to Kirana UI, a light, dark and system menu (a popover drawn
 * as the design's menus are, solid, inverted or glass) kept in a cookie as the site's dark-mode
 * guide keeps it, and a favicon. Its calls to action wear the design's own Button (`STARTER_ITEMS`,
 * which `init` adds with the design system): the look alone, from `button.styles.ts`, on a link,
 * since how a Button becomes a link differs by base and the page is written once per framework.
 * It draws its few icons itself (`home.icons.ts`), since a template does not know the icon
 * library; a file of the project's own imports another by a relative path, so a workspace's
 * aliases leave it alone (`compose.ts`).
 *
 * Everything but the markup is plain TypeScript, the same on every framework: the styles, the
 * icons, the words and links (`home.content.ts`), the menu's behaviour as DOM handlers
 * (`home.menu.ts`) and the mode (`lib/theme.ts`). Each framework writes the markup alone, and a
 * skeleton places it (`reactStarter`, `vueStarter` …). Each text below is the file as an
 * installed project's formatter, linter, type checker and build passed it.
 */
import { KIRANA_SITE, SITE } from "./site.ts"

/** The registry items the page's files import, which `init --template` adds (`kirana-template.items`). */
export const STARTER_ITEMS = ["button"] as const

/**
 * The starter page's words (`components/home.content.ts`), whose two commands are written for the
 * project's layout and runner when it is composed (`starterCommands`): the markers stand in for
 * them here, the same on every framework.
 */
export const STARTER_CONTENT = /(?:^|\/)components\/home\.content\.ts$/
export const STARTER_COMMANDS = {
  add: "__ADD_COMMAND__",
  preset: "__PRESET_COMMAND__",
} as const

/** `lib/theme.ts`: the guide's step 2, and the script its step 5 puts in a static document. */
export const THEME = `/** The three colour modes: \`system\` follows the operating system, \`light\` and \`dark\` pin it. */
export const MODES = ["light", "dark", "system"] as const

export type Mode = (typeof MODES)[number]

/** The cookie that keeps the reader's choice. A server can read it too. */
export const MODE_COOKIE = "theme"

/** A year: the choice outlives the session, and every choice renews it. */
const MAX_AGE = 60 * 60 * 24 * 365

export function isMode(value: unknown): value is Mode {
  return MODES.includes(value as Mode)
}

/** The mode saved in a \`Cookie\` header or in \`document.cookie\`, if it names one. */
export function readMode(cookies: string | null | undefined): Mode {
  const value = cookies
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(\`\${MODE_COOKIE}=\`))
    ?.slice(MODE_COOKIE.length + 1)
  return isMode(value) ? value : "system"
}

/** Shows \`mode\` and keeps it for the next visit. */
export function saveMode(mode: Mode) {
  document.documentElement.dataset.mode = mode
  document.cookie = \`\${MODE_COOKIE}=\${mode}; path=/; max-age=\${MAX_AGE}; samesite=lax\`
}

/**
 * For a document's \`<head>\`, as an inline script: the saved mode on \`<html>\` before the first
 * paint, and the scheme the browser paints with until the page's styles arrive. A page a server
 * renders with the cookie in hand (\`readMode\` on the request's \`Cookie\`) does not need it.
 */
export const MODE_SCRIPT = \`{const mode=document.cookie.match(/(?:^|; )\${MODE_COOKIE}=(light|dark|system)/)?.[1];if(mode){document.documentElement.dataset.mode=mode;const meta=document.querySelector('meta[name="color-scheme"]');if(meta&&mode!=="system")meta.content=mode}}\`
`

const HOME_STYLES = `import { css } from "@kirana-style/core"

import { DARK_SCHEME, axes } from "@/lib/kirana/axes"
import {
  blur,
  breakpoint,
  fontFamily,
  fontSize,
  fontWeight,
  letterSpacing,
  lineHeight,
  shadow,
  space,
} from "@/lib/kirana/scales"
import { font, radius, theme } from "@/lib/kirana/tokens"
import { button } from "@/components/ui/button.styles"

/** A colour at a tenth and a bit of its strength: the glows behind the page. */
const soft = (color: string) => \`color-mix(in oklab, \${color} 14%, transparent)\`

/**
 * The primary colour where it is text or an icon on the page: mixed a little towards the
 * foreground, so a design whose primary is deep in the dark mode still reads there.
 */
const ACCENT = \`color-mix(in oklab, \${theme.primary} 65%, \${theme.foreground})\`

const { inverted, translucent } = axes.menuColor

/** The tick beside a mode in the menu, shown where \`shown\` says. */
const tick = <Shown>(shown: Shown) =>
  ({ width: space[4], height: space[4], opacity: shown }) as const

/** A focused link or button, drawn outside it in the design's ring colour. */
const focus = {
  outlineStyle: { ":focus-visible": "solid" },
  outlineWidth: { ":focus-visible": "2px" },
  outlineColor: { ":focus-visible": theme.ring },
  outlineOffset: { ":focus-visible": "2px" },
} as const

/** What a link needs over the Button's look: no underline. */
const link = css({ textDecoration: "none" })

/** A square the header draws an icon in: a link, or one of the switch's three buttons. */
const square = {
  display: "grid",
  placeItems: "center",
  width: space[8],
  height: space[8],
  padding: 0,
  borderWidth: 0,
  borderRadius: radius.md,
  color: { base: theme.mutedForeground, ":hover": theme.foreground },
  cursor: "pointer",
  ...focus,
} as const

/**
 * The starter page's look, from the design system's tokens and scales alone, so it follows the
 * design \`init\` installed and any \`ui preset\` after it. Logical properties throughout: the page
 * mirrors when it reads right to left. Yours to change or delete.
 */
export const home = {
  page: css({
    minHeight: "100svh",
    display: "flex",
    flexDirection: "column",
    // Two soft glows behind the title, fading into the page: the design's primary colour, and
    // beside it the first of its chart colours.
    backgroundImage: \`radial-gradient(52rem 26rem at 38% -8rem, \${soft(theme.primary)}, transparent 70%), radial-gradient(40rem 22rem at 78% -6rem, \${soft(theme.chart2)}, transparent 70%)\`,
  }),
  frame: css({
    width: "100%",
    maxWidth: "64rem",
    marginInline: "auto",
    paddingInline: space[6],
  }),
  header: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    height: space[16],
  }),
  brand: css({
    color: "inherit",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.semibold,
    textDecoration: "none",
    ...focus,
  }),
  dot: css({
    width: space["1.5"],
    height: space["1.5"],
    borderRadius: radius.full,
    backgroundColor: ACCENT,
  }),
  nav: css({ display: "flex", alignItems: "center", gap: space[1] }),
  navLink: css({
    display: "inline-flex",
    alignItems: "center",
    height: space[8],
    paddingInline: space[3],
    borderRadius: radius.md,
    backgroundColor: { base: "transparent", ":hover": theme.muted },
    color: theme.foreground,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.medium,
    textDecoration: "none",
    ...focus,
  }),
  navIcon: css({
    ...square,
    backgroundColor: { base: "transparent", ":hover": theme.muted },
  }),
  // The colour mode: an outlined icon button that opens a menu.
  trigger: css({
    ...square,
    marginInlineStart: space[2],
    borderWidth: "1px",
    borderColor: theme.border,
    backgroundColor: { base: theme.background, ":hover": theme.muted },
    color: theme.foreground,
  }),
  // The sun in the light scheme, the moon in the dark one: \`display\` is no colour, so it reads
  // the scheme through the mode's conditions instead of \`light-dark()\`.
  sun: css({
    width: space[4],
    height: space[4],
    display: {
      base: "block",
      [DARK_SCHEME]: { base: "none", [axes.mode.light]: "block" },
      [axes.mode.dark]: "none",
    },
  }),
  moon: css({
    width: space[4],
    height: space[4],
    display: {
      base: "none",
      [DARK_SCHEME]: { base: "block", [axes.mode.light]: "none" },
      [axes.mode.dark]: "block",
    },
  }),
  // The menu, drawn as the design's menus are: solid, inverted (in the dark scheme) or glass, by
  // the menu colour on \`<html>\`. It is a popover, so the browser closes it on a click outside
  // or Escape; the page places it under its button (\`home.tsx\`).
  menu: css({
    position: "fixed",
    inset: "auto",
    margin: 0,
    minWidth: "9rem",
    padding: space[1],
    borderWidth: "1px",
    borderColor: theme.border,
    borderRadius: radius.lg,
    colorScheme: { [inverted]: "dark" },
    backgroundColor: {
      base: theme.popover,
      [translucent]: \`color-mix(in oklab, \${theme.popover} 70%, transparent)\`,
    },
    backdropFilter: { [translucent]: \`blur(\${blur["2xl"]}) saturate(150%)\` },
    color: theme.popoverForeground,
    boxShadow: shadow.md,
  }),
  menuLabel: css({
    display: "block",
    paddingBlock: space["1.5"],
    paddingInline: space[2],
    color: theme.mutedForeground,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  }),
  menuItem: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[4],
    width: "100%",
    height: space[8],
    paddingInline: space[2],
    borderWidth: 0,
    borderRadius: radius.md,
    backgroundColor: {
      base: "transparent",
      ":hover": theme.accent,
      ":focus-visible": theme.accent,
    },
    color: "inherit",
    fontFamily: "inherit",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    cursor: "pointer",
    outlineStyle: "none",
  }),
  // Which mode is ticked is read from \`<html data-mode>\` in CSS, so it is right before any
  // script: System where the page pinned neither mode.
  ticks: {
    light: css(tick({ base: 0, [axes.mode.light]: 1 })),
    dark: css(tick({ base: 0, [axes.mode.dark]: 1 })),
    system: css(tick({ base: 1, [axes.mode.light]: 0, [axes.mode.dark]: 0 })),
  },
  icon: css({ width: space[4], height: space[4] }),
  // An arrow that says "forward" points the way the page reads.
  forward: css({
    width: space[4],
    height: space[4],
    scale: { base: "1", ":dir(rtl)": "-1 1" },
  }),
  hero: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: space[6],
    paddingBlock: { base: space[16], [breakpoint.md]: space[24] },
  }),
  label: css({
    display: "inline-flex",
    alignItems: "center",
    gap: space[2],
    height: space[6],
    paddingInline: space["2.5"],
    borderWidth: "1px",
    borderColor: theme.border,
    borderRadius: radius.full,
    backgroundColor: theme.background,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    fontWeight: fontWeight.medium,
  }),
  // The design's heading font; everything else on the page is its body font.
  title: css({
    maxWidth: "52rem",
    margin: 0,
    fontFamily: font.heading,
    fontWeight: fontWeight.normal,
    letterSpacing: letterSpacing.tight,
    fontSize: { base: fontSize["5xl"], [breakpoint.md]: fontSize["7xl"] },
    lineHeight: { base: lineHeight["5xl"], [breakpoint.md]: lineHeight["7xl"] },
    textWrap: "balance",
  }),
  word: css({ color: ACCENT }),
  lede: css({
    maxWidth: "36rem",
    margin: 0,
    color: theme.mutedForeground,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
    textWrap: "pretty",
  }),
  actions: css({
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: space[3],
  }),
  // The calls to action are links in the look of the design's own Button, which \`init\` added
  // with the design system (\`button.styles.ts\`): the style's shape, sizes and states.
  primary: [button({ variant: "default", size: "lg" }), link],
  secondary: [button({ variant: "outline", size: "lg" }), link],
  // Three cells split by 1px gutters: the border's colour shows through the gaps.
  steps: css({
    display: "grid",
    gridTemplateColumns: { base: "1fr", [breakpoint.md]: "repeat(3, 1fr)" },
    gap: "1px",
    marginBlock: \`\${space[4]} \${space[16]}\`,
    overflow: "hidden",
    borderWidth: "1px",
    borderColor: theme.border,
    borderRadius: radius.xl,
    backgroundColor: theme.border,
  }),
  step: css({
    display: "flex",
    flexDirection: "column",
    gap: space[2],
    padding: space[6],
    backgroundColor: theme.background,
  }),
  // An icon on a tint of the page's accent.
  stepIcon: css({
    display: "grid",
    placeItems: "center",
    width: space[9],
    height: space[9],
    marginBlockEnd: space[2],
    borderRadius: radius.md,
    backgroundColor: soft(ACCENT),
    color: ACCENT,
  }),
  stepGlyph: css({ width: space[5], height: space[5] }),
  // A step's title is a link to more about it.
  stepLink: css({
    color: "inherit",
    textDecoration: { base: "none", ":hover": "underline" },
    textUnderlineOffset: "4px",
    ...focus,
  }),
  stepTitle: css({
    margin: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.medium,
  }),
  stepText: css({
    margin: 0,
    color: theme.mutedForeground,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
  code: css({
    alignSelf: "flex-start",
    marginBlockStart: space[2],
    paddingBlock: space[1],
    paddingInline: space[2],
    borderRadius: radius.md,
    backgroundColor: theme.muted,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  }),
  // Under the three cells, in the same frame: every colour of the design as a small dot.
  palette: css({
    gridColumn: "1 / -1",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[4],
    paddingBlock: space[4],
    paddingInline: space[6],
    backgroundColor: theme.background,
  }),
  paletteText: css({
    margin: 0,
    color: theme.mutedForeground,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
  paletteName: css({ color: theme.foreground, fontWeight: fontWeight.medium }),
  dots: css({
    display: "flex",
    flexWrap: "wrap",
    gap: space["1.5"],
    margin: 0,
    padding: 0,
    listStyle: "none",
  }),
  swatch: css({
    display: "block",
    width: space[5],
    height: space[5],
    borderWidth: "1px",
    borderColor: theme.border,
    borderRadius: radius.full,
  }),
  // Each dot's colour, by the token it shows.
  swatches: {
    background: css({ backgroundColor: theme.background }),
    foreground: css({ backgroundColor: theme.foreground }),
    card: css({ backgroundColor: theme.card }),
    popover: css({ backgroundColor: theme.popover }),
    primary: css({ backgroundColor: theme.primary }),
    secondary: css({ backgroundColor: theme.secondary }),
    muted: css({ backgroundColor: theme.muted }),
    accent: css({ backgroundColor: theme.accent }),
    destructive: css({ backgroundColor: theme.destructive }),
    border: css({ backgroundColor: theme.border }),
    input: css({ backgroundColor: theme.input }),
    ring: css({ backgroundColor: theme.ring }),
    chart1: css({ backgroundColor: theme.chart1 }),
    chart2: css({ backgroundColor: theme.chart2 }),
    chart3: css({ backgroundColor: theme.chart3 }),
    chart4: css({ backgroundColor: theme.chart4 }),
    chart5: css({ backgroundColor: theme.chart5 }),
  },
  spacer: css({ flex: 1 }),
  footer: css({
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: space[2],
    paddingBlock: space[6],
    borderBlockStartWidth: "1px",
    borderBlockStartColor: theme.border,
    color: theme.mutedForeground,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  }),
  footerLinks: css({ display: "flex", gap: space[4] }),
  link: css({
    color: { base: "inherit", ":hover": theme.foreground },
    textUnderlineOffset: "4px",
    ...focus,
  }),
}
`

/**
 * `components/home.icons.ts`: the page's few icons as data, since a new project has no icon
 * library until its first component brings the one its design names.
 */
const HOME_ICONS = `/**
 * The starter page's icons, drawn here because a new project has no icon library until its first
 * component brings the one its design names. Once it has, import from that package instead.
 *
 * Each is a 24 by 24 outline: a list of SVG elements and their attributes.
 * Lucide (https://lucide.dev), ISC License, Copyright (c) Lucide Icons and Contributors;
 * \`github\` from Hugeicons Free (https://hugeicons.com), MIT License.
 */
export type IconNode = readonly (readonly [
  string,
  Readonly<Record<string, string>>,
])[]

export const ICONS = {
  sun: [
    ["circle", { cx: "12", cy: "12", r: "4" }],
    ["path", { d: "M12 2v2" }],
    ["path", { d: "M12 20v2" }],
    ["path", { d: "m4.93 4.93 1.41 1.41" }],
    ["path", { d: "m17.66 17.66 1.41 1.41" }],
    ["path", { d: "M2 12h2" }],
    ["path", { d: "M20 12h2" }],
    ["path", { d: "m6.34 17.66-1.41 1.41" }],
    ["path", { d: "m19.07 4.93-1.41 1.41" }],
  ],
  moon: [
    [
      "path",
      {
        d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
      },
    ],
  ],
  monitor: [
    ["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2" }],
    ["line", { x1: "8", x2: "16", y1: "21", y2: "21" }],
    ["line", { x1: "12", x2: "12", y1: "17", y2: "21" }],
  ],
  arrow: [
    ["path", { d: "M5 12h14" }],
    ["path", { d: "m12 5 7 7-7 7" }],
  ],
  blocks: [
    [
      "path",
      {
        d: "M10 22V7a1 1 0 0 0-1-1H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a1 1 0 0 0-1-1H2",
      },
    ],
    ["rect", { x: "14", y: "2", width: "8", height: "8", rx: "1" }],
  ],
  palette: [
    [
      "path",
      {
        d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
      },
    ],
    ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor" }],
    ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor" }],
    ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor" }],
    ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor" }],
  ],
  editor: [
    ["path", { d: "m10 9-3 3 3 3" }],
    ["path", { d: "m14 15 3-3-3-3" }],
    ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2" }],
  ],
  check: [["path", { d: "M20 6 9 17l-5-5" }]],
  book: [
    ["path", { d: "M12 5v16" }],
    [
      "path",
      {
        d: "M20.001 19A2 2 0 0022 17V5a2 2 0 00-1.999-2L16 3.002A5 5 0 0012 5a5 5 0 00-4-2H4a2 2 0 00-2 2v12a2 2 0 001.999 2H8a5 5 0 014 2 5 5 0 014-2z",
      },
    ],
  ],
  agent: [
    ["path", { d: "M12 8V4H8" }],
    ["rect", { width: "16", height: "12", x: "4", y: "8", rx: "2" }],
    ["path", { d: "M2 14h2" }],
    ["path", { d: "M20 14h2" }],
    ["path", { d: "M15 13v2" }],
    ["path", { d: "M9 13v2" }],
  ],
  github: [
    ["path", { d: "M10 20.5675C6.57143 21.7248 3.71429 20.5675 2 17" }],
    [
      "path",
      {
        d: "M10 22V18.7579C10 18.1596 10.1839 17.6396 10.4804 17.1699C10.6838 16.8476 10.5445 16.3904 10.1771 16.2894C7.13394 15.4528 5 14.1077 5 9.64606C5 8.48611 5.38005 7.39556 6.04811 6.4464C6.21437 6.21018 6.29749 6.09208 6.31748 5.9851C6.33746 5.87813 6.30272 5.73852 6.23322 5.45932C5.95038 4.32292 5.96871 3.11619 6.39322 2.02823C6.39322 2.02823 7.27042 1.74242 9.26698 2.98969C9.72282 3.27447 9.95075 3.41686 10.1515 3.44871C10.3522 3.48056 10.6206 3.41384 11.1573 3.28041C11.8913 3.09795 12.6476 3 13.5 3C14.3524 3 15.1087 3.09795 15.8427 3.28041C16.3794 3.41384 16.6478 3.48056 16.8485 3.44871C17.0493 3.41686 17.2772 3.27447 17.733 2.98969C19.7296 1.74242 20.6068 2.02823 20.6068 2.02823C21.0313 3.11619 21.0496 4.32292 20.7668 5.45932C20.6973 5.73852 20.6625 5.87813 20.6825 5.9851C20.7025 6.09207 20.7856 6.21019 20.9519 6.4464C21.6199 7.39556 22 8.48611 22 9.64606C22 14.1077 19.8661 15.4528 16.8229 16.2894C16.4555 16.3904 16.3162 16.8476 16.5196 17.1699C16.8161 17.6396 17 18.1596 17 18.7579V22",
      },
    ],
  ],
} as const satisfies Record<string, IconNode>

export type IconName = keyof typeof ICONS

/** What every drawing's \`<svg>\` takes: an outline in the text's colour, hidden from readers. */
export const ICON_ATTRIBUTES = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": "2",
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
} as const
`

const HOME_CONTENT = `import type { IconName } from "./home.icons"

/** Where the page's links go: the site, Kirana (the compiler) and Kirana UI (the components). */
export const SITE = "__SITE__"
export const KIRANA = "https://github.com/kirana-style/kirana"
export const KIRANA_UI = "https://github.com/kirana-style/kirana-ui"
/** The docs as a person reads them, and as an agent does (every page, as plain text). */
export const DOCS = \`\${SITE}/docs\`
export const AGENTS = \`\${SITE}/llms.txt\`
/** Kirana's editor extension: what it shows, and where to get it. */
export const EDITOR = "__KIRANA_SITE__/editor"

/** The colour modes as the menu names them, in its order. */
export const MODE_LABELS = [
  ["light", "Light"],
  ["dark", "Dark"],
  ["system", "System"],
] as const

/** The design's colours, each by its token's name in \`theme\`. */
export const COLOURS = [
  "background",
  "foreground",
  "card",
  "popover",
  "primary",
  "secondary",
  "muted",
  "accent",
  "destructive",
  "border",
  "input",
  "ring",
  "chart1",
  "chart2",
  "chart3",
  "chart4",
  "chart5",
] as const

/** What to do first, each with where to read more and the command or the name it goes by. */
export const STEPS: {
  icon: IconName
  title: string
  href: string
  text: string
  code: string
}[] = [
  {
    icon: "blocks",
    title: "Add a component",
    href: \`\${SITE}/docs/components\`,
    text: "It arrives as source in this project, yours to edit.",
    code: "__ADD_COMMAND__",
  },
  {
    icon: "palette",
    title: "Change the design",
    href: \`\${SITE}/create\`,
    text: "One code moves every colour, radius and font at once.",
    code: "__PRESET_COMMAND__",
  },
  {
    icon: "editor",
    title: "Install the editor extension",
    href: EDITOR,
    text: "Find it in your editor's extensions: it shows what a style compiles to.",
    code: 'Extensions: search "Kirana"',
  },
]
`
  .replace("__SITE__", SITE)
  .replace("__KIRANA_SITE__", KIRANA_SITE)

const HOME_MENU = `import { isMode, readMode, saveMode } from "../lib/theme"

/**
 * The colour-mode menu's behaviour, as plain DOM handlers, so the page's markup is all a
 * framework has to write. The menu is a popover (\`popover="auto"\`): the browser opens it from
 * its button (\`popovertarget\`), and closes it on Escape, on a click outside and when a mode is
 * chosen (\`popovertargetaction="hide"\`), giving the focus back to the button.
 */
export const MENU = "kirana-mode-menu"

const menu = () => document.getElementById(MENU)
const modes = () => [
  ...(menu()?.querySelectorAll<HTMLButtonElement>("button[value]") ?? []),
]

/** \`beforetoggle\`: the menu under its button, their end edges in line. */
export function placeMenu(event: Event) {
  const popup = menu()
  const trigger = document.querySelector(\`[popovertarget="\${MENU}"]\`)
  if ((event as ToggleEvent).newState !== "open" || !popup || !trigger) return
  const box = trigger.getBoundingClientRect()
  popup.style.top = \`\${box.bottom + 6}px\`
  popup.style.right = \`\${window.innerWidth - box.right}px\`
}

/** \`toggle\`: once open, the saved mode is the checked one and takes the focus. */
export function openMenu(event: Event) {
  if ((event as ToggleEvent).newState !== "open") return
  const saved = readMode(document.cookie)
  for (const item of modes()) {
    item.setAttribute("aria-checked", String(item.value === saved))
    if (item.value === saved) item.focus()
  }
}

/** \`keydown\`: the arrow keys move through the modes, round the ends. */
export function moveInMenu(event: KeyboardEvent) {
  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
  if (!step) return
  event.preventDefault()
  const all = modes()
  const at = all.indexOf(document.activeElement as HTMLButtonElement)
  all[(at + step + all.length) % all.length]?.focus()
}

/** \`click\` on a mode: shown and kept (\`lib/theme.ts\`); the browser closes the menu. */
export function chooseMode(event: Event) {
  const item = (event.target as Element).closest<HTMLButtonElement>(
    "button[value]"
  )
  if (item && isMode(item.value)) saveMode(item.value)
}
`

const REACT = `import { createElement } from "react"
import type { Sx } from "@kirana-style/core"

import {
  AGENTS,
  COLOURS,
  DOCS,
  KIRANA,
  KIRANA_UI,
  MODE_LABELS,
  SITE,
  STEPS,
} from "./home.content"
import { ICONS } from "./home.icons"
import type { IconName } from "./home.icons"
import {
  MENU,
  chooseMode,
  moveInMenu,
  openMenu,
  placeMenu,
} from "./home.menu"
import { home } from "./home.styles"

/** One of \`home.icons.ts\`'s drawings, sized and coloured by \`sx\`. */
function Icon({ name, sx }: { name: IconName; sx: Sx }) {
  return (
    <svg
      sx={sx}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name].map(([tag, attributes], index) =>
        createElement(tag, { ...attributes, key: index })
      )}
    </svg>
  )
}

/**
 * Light, dark or the system's, kept in a cookie (\`lib/theme.ts\`): an icon button and its menu,
 * a popover the browser opens and closes (\`home.menu.ts\`). Which mode is ticked is CSS reading
 * \`<html data-mode>\`.
 */
function ModeMenu() {
  return (
    <>
      <button
        type="button"
        aria-label="Colour mode"
        title="Colour mode"
        aria-haspopup="menu"
        popoverTarget={MENU}
        sx={home.trigger}
      >
        <Icon name="sun" sx={home.sun} />
        <Icon name="moon" sx={home.moon} />
      </button>
      <div
        id={MENU}
        popover="auto"
        role="menu"
        tabIndex={-1}
        aria-label="Colour mode"
        sx={home.menu}
        onBeforeToggle={(event) => placeMenu(event.nativeEvent)}
        onToggle={(event) => openMenu(event.nativeEvent)}
        onKeyDown={(event) => moveInMenu(event.nativeEvent)}
      >
        <span sx={home.menuLabel}>Colour mode</span>
        {MODE_LABELS.map(([mode, label]) => (
          <button
            key={mode}
            type="button"
            role="menuitemradio"
            aria-checked="false"
            value={mode}
            popoverTarget={MENU}
            popoverTargetAction="hide"
            sx={home.menuItem}
            onClick={(event) => chooseMode(event.nativeEvent)}
          >
            {label}
            <Icon name="check" sx={home.ticks[mode]} />
          </button>
        ))}
      </div>
    </>
  )
}

/**
 * The page a new project starts with: the design system as it was installed (the heading font in
 * the title, the body font under it, the colours as swatches) and what to do next. Replace it
 * with your own.
 */
export function Home() {
  return (
    <div sx={home.page}>
      {/* One layout whatever way the page reads: the name at the left, the links at the right. */}
      <header sx={[home.frame, home.header]} dir="ltr">
        <a sx={home.brand} href={SITE}>
          Kirana UI
        </a>
        <nav sx={home.nav} aria-label="Kirana UI">
          <a sx={home.navLink} href={\`\${SITE}/docs\`}>
            Docs
          </a>
          <a sx={home.navIcon} href={KIRANA} aria-label="GitHub" title="GitHub">
            <Icon name="github" sx={home.icon} />
          </a>
          <ModeMenu />
        </nav>
      </header>

      <main sx={[home.frame, home.hero]}>
        <span sx={home.label} dir="auto">
          <span sx={home.dot} aria-hidden="true" />
          The design system is installed
        </span>
        <h1 sx={home.title} dir="auto">
          <span sx={home.word}>Light</span> through every line of your styles.
        </h1>
        <p sx={home.lede} dir="auto">
          The tokens, the scales and every component you add live in this
          project as source. The title is in your heading font, this line in
          your body font.
        </p>
        <div sx={home.actions}>
          <a sx={home.primary} href={\`\${SITE}/docs/components\`}>
            Browse the components
            <Icon name="arrow" sx={home.forward} />
          </a>
          <a sx={home.secondary} href={DOCS}>
            <Icon name="book" sx={home.icon} />
            Docs
          </a>
          <a sx={home.secondary} href={AGENTS}>
            <Icon name="agent" sx={home.icon} />
            For agents
          </a>
        </div>
      </main>

      <section sx={home.frame} aria-label="First steps">
        <div sx={home.steps}>
          {STEPS.map((step) => (
            <article key={step.title} sx={home.step}>
              <span sx={home.stepIcon}>
                <Icon name={step.icon} sx={home.stepGlyph} />
              </span>
              <h2 sx={home.stepTitle} dir="auto">
                <a sx={home.stepLink} href={step.href}>
                  {step.title}
                </a>
              </h2>
              <p sx={home.stepText} dir="auto">
                {step.text}
              </p>
              <code sx={home.code} dir="ltr">
                {step.code}
              </code>
            </article>
          ))}
          <div sx={home.palette}>
            <p sx={home.paletteText} dir="auto">
              <span sx={home.paletteName}>Your colours.</span> Each one a token
              with a light and a dark value.
            </p>
            <ul sx={home.dots} aria-label="The design's colours">
              {COLOURS.map((name) => (
                <li key={name} title={name}>
                  <span
                    sx={[home.swatch, home.swatches[name]]}
                    role="img"
                    aria-label={name}
                  />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div sx={home.spacer} />
      <footer sx={home.frame}>
        <div sx={home.footer}>
          <span dir="auto">Built with Kirana UI.</span>
          <span sx={home.footerLinks}>
            <a sx={home.link} href={\`\${SITE}/docs\`}>
              Docs
            </a>
            <a sx={home.link} href={KIRANA_UI}>
              GitHub
            </a>
            <a sx={home.link} href={\`\${SITE}/create\`}>
              Design your own
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}
`

const VUE = `<script setup lang="ts">
/**
 * The page a new project starts with: the design system as it was installed (the heading font in
 * the title, the body font under it, every colour as a dot) and what to do next. Replace it with
 * your own.
 */
import {
  AGENTS,
  COLOURS,
  DOCS,
  KIRANA,
  KIRANA_UI,
  MODE_LABELS,
  SITE,
  STEPS,
} from "./home.content"
import { ICONS, ICON_ATTRIBUTES } from "./home.icons"
import {
  MENU,
  chooseMode,
  moveInMenu,
  openMenu,
  placeMenu,
} from "./home.menu"
import { home } from "./home.styles"
</script>

<template>
  <div :sx="home.page">
    <!-- One layout whatever way the page reads: the name at the left, the links at the right. -->
    <header :sx="[home.frame, home.header]" dir="ltr">
      <a :sx="home.brand" :href="SITE">Kirana UI</a>
      <nav :sx="home.nav" aria-label="Kirana UI">
        <a :sx="home.navLink" :href="\`\${SITE}/docs\`">Docs</a>
        <a :sx="home.navIcon" :href="KIRANA" aria-label="GitHub" title="GitHub">
          <svg :sx="home.icon" v-bind="ICON_ATTRIBUTES">
            <component
              :is="tag"
              v-for="([tag, attributes], index) in ICONS.github"
              :key="index"
              v-bind="attributes"
            />
          </svg>
        </a>
        <!--
          Light, dark or the system's, kept in a cookie (lib/theme.ts): an icon button and its
          menu, a popover the browser opens and closes (home.menu.ts). Which mode is ticked is
          CSS reading <html data-mode>.
        -->
        <button
          type="button"
          aria-label="Colour mode"
          title="Colour mode"
          aria-haspopup="menu"
          :popovertarget="MENU"
          :sx="home.trigger"
        >
          <svg :sx="home.sun" v-bind="ICON_ATTRIBUTES">
            <component
              :is="tag"
              v-for="([tag, attributes], index) in ICONS.sun"
              :key="index"
              v-bind="attributes"
            />
          </svg>
          <svg :sx="home.moon" v-bind="ICON_ATTRIBUTES">
            <component
              :is="tag"
              v-for="([tag, attributes], index) in ICONS.moon"
              :key="index"
              v-bind="attributes"
            />
          </svg>
        </button>
        <div
          :id="MENU"
          popover="auto"
          role="menu"
          tabindex="-1"
          aria-label="Colour mode"
          :sx="home.menu"
          @beforetoggle="placeMenu"
          @toggle="openMenu"
          @keydown="moveInMenu"
        >
          <span :sx="home.menuLabel">Colour mode</span>
          <button
            v-for="[mode, label] in MODE_LABELS"
            :key="mode"
            type="button"
            role="menuitemradio"
            aria-checked="false"
            :value="mode"
            :popovertarget="MENU"
            popovertargetaction="hide"
            :sx="home.menuItem"
            @click="chooseMode"
          >
            {{ label }}
            <svg :sx="home.ticks[mode]" v-bind="ICON_ATTRIBUTES">
              <component
                :is="tag"
                v-for="([tag, attributes], index) in ICONS.check"
                :key="index"
                v-bind="attributes"
              />
            </svg>
          </button>
        </div>
      </nav>
    </header>

    <main :sx="[home.frame, home.hero]">
      <span :sx="home.label" dir="auto">
        <span :sx="home.dot" aria-hidden="true" />
        The design system is installed
      </span>
      <h1 :sx="home.title" dir="auto">
        <span :sx="home.word">Light</span> through every line of your styles.
      </h1>
      <p :sx="home.lede" dir="auto">
        The tokens, the scales and every component you add live in this project
        as source. The title is in your heading font, this line in your body
        font.
      </p>
      <div :sx="home.actions">
        <a :sx="home.primary" :href="\`\${SITE}/docs/components\`">
          Browse the components
          <svg :sx="home.forward" v-bind="ICON_ATTRIBUTES">
            <component
              :is="tag"
              v-for="([tag, attributes], index) in ICONS.arrow"
              :key="index"
              v-bind="attributes"
            />
          </svg>
        </a>
        <a :sx="home.secondary" :href="DOCS">
          <svg :sx="home.icon" v-bind="ICON_ATTRIBUTES">
            <component
              :is="tag"
              v-for="([tag, attributes], index) in ICONS.book"
              :key="index"
              v-bind="attributes"
            />
          </svg>
          Docs
        </a>
        <a :sx="home.secondary" :href="AGENTS">
          <svg :sx="home.icon" v-bind="ICON_ATTRIBUTES">
            <component
              :is="tag"
              v-for="([tag, attributes], index) in ICONS.agent"
              :key="index"
              v-bind="attributes"
            />
          </svg>
          For agents
        </a>
      </div>
    </main>

    <section :sx="home.frame" aria-label="First steps">
      <div :sx="home.steps">
        <article v-for="step in STEPS" :key="step.title" :sx="home.step">
          <span :sx="home.stepIcon">
            <svg :sx="home.stepGlyph" v-bind="ICON_ATTRIBUTES">
              <component
                :is="tag"
                v-for="([tag, attributes], index) in ICONS[step.icon]"
                :key="index"
                v-bind="attributes"
              />
            </svg>
          </span>
          <h2 :sx="home.stepTitle" dir="auto">
            <a :sx="home.stepLink" :href="step.href">{{ step.title }}</a>
          </h2>
          <p :sx="home.stepText" dir="auto">{{ step.text }}</p>
          <code :sx="home.code" dir="ltr">{{ step.code }}</code>
        </article>
        <div :sx="home.palette">
          <p :sx="home.paletteText" dir="auto">
            <span :sx="home.paletteName">Your colours.</span> Each one a token
            with a light and a dark value.
          </p>
          <ul :sx="home.dots" aria-label="The design's colours">
            <li v-for="name in COLOURS" :key="name" :title="name">
              <span
                :sx="[home.swatch, home.swatches[name]]"
                role="img"
                :aria-label="name"
              />
            </li>
          </ul>
        </div>
      </div>
    </section>

    <div :sx="home.spacer" />
    <footer :sx="home.frame">
      <div :sx="home.footer">
        <span dir="auto">Built with Kirana UI.</span>
        <span :sx="home.footerLinks">
          <a :sx="home.link" :href="\`\${SITE}/docs\`">Docs</a>
          <a :sx="home.link" :href="KIRANA_UI">GitHub</a>
          <a :sx="home.link" :href="\`\${SITE}/create\`">Design your own</a>
        </span>
      </div>
    </footer>
  </div>
</template>
`

const SVELTE = `<script lang="ts">
  /**
   * The page a new project starts with: the design system as it was installed (the heading font in
   * the title, the body font under it, every colour as a dot) and what to do next. Replace it with
   * your own.
   */
  import {
    AGENTS,
    COLOURS,
    DOCS,
    KIRANA,
    KIRANA_UI,
    MODE_LABELS,
    SITE,
    STEPS,
  } from "./home.content"
  import { ICONS, ICON_ATTRIBUTES } from "./home.icons"
  import {
    MENU,
    chooseMode,
    moveInMenu,
    openMenu,
    placeMenu,
  } from "./home.menu"
  import { home } from "./home.styles"
</script>

<div sx={home.page}>
  <!-- One layout whatever way the page reads: the name at the left, the links at the right. -->
  <header sx={[home.frame, home.header]} dir="ltr">
    <a sx={home.brand} href={SITE}>Kirana UI</a>
    <nav sx={home.nav} aria-label="Kirana UI">
      <a sx={home.navLink} href="{SITE}/docs">Docs</a>
      <a sx={home.navIcon} href={KIRANA} aria-label="GitHub" title="GitHub">
        <svg sx={home.icon} {...ICON_ATTRIBUTES}>
          {#each ICONS.github as [tag, attributes], index (index)}
            <svelte:element this={tag} {...attributes} />
          {/each}
        </svg>
      </a>
      <!--
        Light, dark or the system's, kept in a cookie (lib/theme.ts): an icon button and its
        menu, a popover the browser opens and closes (home.menu.ts). Which mode is ticked is
        CSS reading <html data-mode>.
      -->
      <button
        type="button"
        aria-label="Colour mode"
        title="Colour mode"
        aria-haspopup="menu"
        popovertarget={MENU}
        sx={home.trigger}
      >
        <svg sx={home.sun} {...ICON_ATTRIBUTES}>
          {#each ICONS.sun as [tag, attributes], index (index)}
            <svelte:element this={tag} {...attributes} />
          {/each}
        </svg>
        <svg sx={home.moon} {...ICON_ATTRIBUTES}>
          {#each ICONS.moon as [tag, attributes], index (index)}
            <svelte:element this={tag} {...attributes} />
          {/each}
        </svg>
      </button>
      <div
        id={MENU}
        popover="auto"
        role="menu"
        tabindex="-1"
        aria-label="Colour mode"
        sx={home.menu}
        onbeforetoggle={placeMenu}
        ontoggle={openMenu}
        onkeydown={moveInMenu}
      >
        <span sx={home.menuLabel}>Colour mode</span>
        {#each MODE_LABELS as [mode, label] (mode)}
          <button
            type="button"
            role="menuitemradio"
            aria-checked="false"
            value={mode}
            popovertarget={MENU}
            popovertargetaction="hide"
            sx={home.menuItem}
            onclick={chooseMode}
          >
            {label}
            <svg sx={home.ticks[mode]} {...ICON_ATTRIBUTES}>
              {#each ICONS.check as [tag, attributes], index (index)}
                <svelte:element this={tag} {...attributes} />
              {/each}
            </svg>
          </button>
        {/each}
      </div>
    </nav>
  </header>

  <main sx={[home.frame, home.hero]}>
    <span sx={home.label} dir="auto">
      <span sx={home.dot} aria-hidden="true"></span>
      The design system is installed
    </span>
    <h1 sx={home.title} dir="auto">
      <span sx={home.word}>Light</span> through every line of your styles.
    </h1>
    <p sx={home.lede} dir="auto">
      The tokens, the scales and every component you add live in this project as
      source. The title is in your heading font, this line in your body font.
    </p>
    <div sx={home.actions}>
      <a sx={home.primary} href="{SITE}/docs/components">
        Browse the components
        <svg sx={home.forward} {...ICON_ATTRIBUTES}>
          {#each ICONS.arrow as [tag, attributes], index (index)}
            <svelte:element this={tag} {...attributes} />
          {/each}
        </svg>
      </a>
      <a sx={home.secondary} href={DOCS}>
        <svg sx={home.icon} {...ICON_ATTRIBUTES}>
          {#each ICONS.book as [tag, attributes], index (index)}
            <svelte:element this={tag} {...attributes} />
          {/each}
        </svg>
        Docs
      </a>
      <a sx={home.secondary} href={AGENTS}>
        <svg sx={home.icon} {...ICON_ATTRIBUTES}>
          {#each ICONS.agent as [tag, attributes], index (index)}
            <svelte:element this={tag} {...attributes} />
          {/each}
        </svg>
        For agents
      </a>
    </div>
  </main>

  <section sx={home.frame} aria-label="First steps">
    <div sx={home.steps}>
      {#each STEPS as step (step.title)}
        <article sx={home.step}>
          <span sx={home.stepIcon}>
            <svg sx={home.stepGlyph} {...ICON_ATTRIBUTES}>
              {#each ICONS[step.icon] as [tag, attributes], index (index)}
                <svelte:element this={tag} {...attributes} />
              {/each}
            </svg>
          </span>
          <h2 sx={home.stepTitle} dir="auto">
            <a sx={home.stepLink} href={step.href}>{step.title}</a>
          </h2>
          <p sx={home.stepText} dir="auto">{step.text}</p>
          <code sx={home.code} dir="ltr">{step.code}</code>
        </article>
      {/each}
      <div sx={home.palette}>
        <p sx={home.paletteText} dir="auto">
          <span sx={home.paletteName}>Your colours.</span> Each one a token with a
          light and a dark value.
        </p>
        <ul sx={home.dots} aria-label="The design's colours">
          {#each COLOURS as name (name)}
            <li title={name}>
              <span
                sx={[home.swatch, home.swatches[name]]}
                role="img"
                aria-label={name}
              ></span>
            </li>
          {/each}
        </ul>
      </div>
    </div>
  </section>

  <div sx={home.spacer}></div>
  <footer sx={home.frame}>
    <div sx={home.footer}>
      <span dir="auto">Built with Kirana UI.</span>
      <span sx={home.footerLinks}>
        <a sx={home.link} href="{SITE}/docs">Docs</a>
        <a sx={home.link} href={KIRANA_UI}>GitHub</a>
        <a sx={home.link} href="{SITE}/create">Design your own</a>
      </span>
    </div>
  </footer>
</div>
`

/** Solid 1's and Solid 2's alike, but for where `Dynamic` comes from. */
const SOLID = `import type { Sx } from "@kirana-style/core"
import { For } from "solid-js"
import { Dynamic } from "solid-js/web"

import {
  AGENTS,
  COLOURS,
  DOCS,
  KIRANA,
  KIRANA_UI,
  MODE_LABELS,
  SITE,
  STEPS,
} from "./home.content"
import { ICONS, ICON_ATTRIBUTES } from "./home.icons"
import type { IconName } from "./home.icons"
import { MENU, chooseMode, moveInMenu, openMenu, placeMenu } from "./home.menu"
import { home } from "./home.styles"

/** One of \`home.icons.ts\`'s drawings, sized and coloured by \`sx\`. */
function Icon(props: { name: IconName; sx: Sx }) {
  return (
    <svg sx={props.sx} {...ICON_ATTRIBUTES} aria-hidden="true">
      <For each={ICONS[props.name]}>
        {([tag, attributes]) => <Dynamic component={tag} {...attributes} />}
      </For>
    </svg>
  )
}

/**
 * Light, dark or the system's, kept in a cookie (\`lib/theme.ts\`): an icon button and its menu,
 * a popover the browser opens and closes (\`home.menu.ts\`). Which mode is ticked is CSS reading
 * \`<html data-mode>\`.
 */
function ModeMenu() {
  return (
    <>
      <button
        type="button"
        aria-label="Colour mode"
        title="Colour mode"
        aria-haspopup="menu"
        popovertarget={MENU}
        sx={home.trigger}
      >
        <Icon name="sun" sx={home.sun} />
        <Icon name="moon" sx={home.moon} />
      </button>
      <div
        id={MENU}
        popover="auto"
        role="menu"
        tabindex={-1}
        aria-label="Colour mode"
        sx={home.menu}
        onBeforeToggle={placeMenu}
        onToggle={openMenu}
        onKeyDown={moveInMenu}
      >
        <span sx={home.menuLabel}>Colour mode</span>
        <For each={MODE_LABELS}>
          {([mode, label]) => (
            <button
              type="button"
              role="menuitemradio"
              aria-checked="false"
              value={mode}
              popovertarget={MENU}
              popovertargetaction="hide"
              sx={home.menuItem}
              onClick={chooseMode}
            >
              {label}
              <Icon name="check" sx={home.ticks[mode]} />
            </button>
          )}
        </For>
      </div>
    </>
  )
}

/**
 * The page a new project starts with: the design system as it was installed (the heading font in
 * the title, the body font under it, the colours as swatches) and what to do next. Replace it
 * with your own.
 */
export function Home() {
  return (
    <div sx={home.page}>
      {/* One layout whatever way the page reads: the name at the left, the links at the right. */}
      <header sx={[home.frame, home.header]} dir="ltr">
        <a sx={home.brand} href={SITE}>
          Kirana UI
        </a>
        <nav sx={home.nav} aria-label="Kirana UI">
          <a sx={home.navLink} href={\`\${SITE}/docs\`}>
            Docs
          </a>
          <a sx={home.navIcon} href={KIRANA} aria-label="GitHub" title="GitHub">
            <Icon name="github" sx={home.icon} />
          </a>
          <ModeMenu />
        </nav>
      </header>

      <main sx={[home.frame, home.hero]}>
        <span sx={home.label} dir="auto">
          <span sx={home.dot} aria-hidden="true" />
          The design system is installed
        </span>
        <h1 sx={home.title} dir="auto">
          <span sx={home.word}>Light</span> through every line of your styles.
        </h1>
        <p sx={home.lede} dir="auto">
          The tokens, the scales and every component you add live in this
          project as source. The title is in your heading font, this line in
          your body font.
        </p>
        <div sx={home.actions}>
          <a sx={home.primary} href={\`\${SITE}/docs/components\`}>
            Browse the components
            <Icon name="arrow" sx={home.forward} />
          </a>
          <a sx={home.secondary} href={DOCS}>
            <Icon name="book" sx={home.icon} />
            Docs
          </a>
          <a sx={home.secondary} href={AGENTS}>
            <Icon name="agent" sx={home.icon} />
            For agents
          </a>
        </div>
      </main>

      <section sx={home.frame} aria-label="First steps">
        <div sx={home.steps}>
          <For each={STEPS}>
            {(step) => (
              <article sx={home.step}>
                <span sx={home.stepIcon}>
                  <Icon name={step.icon} sx={home.stepGlyph} />
                </span>
                <h2 sx={home.stepTitle} dir="auto">
                  <a sx={home.stepLink} href={step.href}>
                    {step.title}
                  </a>
                </h2>
                <p sx={home.stepText} dir="auto">
                  {step.text}
                </p>
                <code sx={home.code} dir="ltr">
                  {step.code}
                </code>
              </article>
            )}
          </For>
          <div sx={home.palette}>
            <p sx={home.paletteText} dir="auto">
              <span sx={home.paletteName}>Your colours.</span> Each one a token
              with a light and a dark value.
            </p>
            <ul sx={home.dots} aria-label="The design's colours">
              <For each={COLOURS}>
                {(name) => (
                  <li title={name}>
                    <span
                      sx={[home.swatch, home.swatches[name]]}
                      role="img"
                      aria-label={name}
                    />
                  </li>
                )}
              </For>
            </ul>
          </div>
        </div>
      </section>

      <div sx={home.spacer} />
      <footer sx={home.frame}>
        <div sx={home.footer}>
          <span dir="auto">Built with Kirana UI.</span>
          <span sx={home.footerLinks}>
            <a sx={home.link} href={\`\${SITE}/docs\`}>
              Docs
            </a>
            <a sx={home.link} href={KIRANA_UI}>
              GitHub
            </a>
            <a sx={home.link} href={\`\${SITE}/create\`}>
              Design your own
            </a>
          </span>
        </div>
      </footer>
    </div>
  )
}
`

const ANGULAR = `import { Component, input } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"

import {
  AGENTS,
  COLOURS,
  DOCS,
  KIRANA,
  KIRANA_UI,
  MODE_LABELS,
  SITE,
  STEPS,
} from "./home.content"
import { ICONS, ICON_ATTRIBUTES } from "./home.icons"
import type { IconName, IconNode } from "./home.icons"
import { MENU, chooseMode, moveInMenu, openMenu, placeMenu } from "./home.menu"
import { home } from "./home.styles"

/** One of \`home.icons.ts\`'s drawings, on an \`<svg>\` the caller sizes and colours with \`[sx]\`. */
@Component({
  selector: "svg[homeIcon]",
  host: {
    "[attr.viewBox]": "attributes.viewBox",
    "[attr.fill]": "attributes.fill",
    "[attr.stroke]": "attributes.stroke",
    "[attr.stroke-width]": "attributes['stroke-width']",
    "[attr.stroke-linecap]": "attributes['stroke-linecap']",
    "[attr.stroke-linejoin]": "attributes['stroke-linejoin']",
    "aria-hidden": "true",
  },
  template: \`@for (node of nodes(); track $index) {
    @switch (node[0]) {
      @case ("circle") {
        <svg:circle
          [attr.cx]="of(node, 'cx')"
          [attr.cy]="of(node, 'cy')"
          [attr.r]="of(node, 'r')"
          [attr.fill]="of(node, 'fill')"
        />
      }
      @case ("rect") {
        <svg:rect
          [attr.x]="of(node, 'x')"
          [attr.y]="of(node, 'y')"
          [attr.width]="of(node, 'width')"
          [attr.height]="of(node, 'height')"
          [attr.rx]="of(node, 'rx')"
        />
      }
      @case ("line") {
        <svg:line
          [attr.x1]="of(node, 'x1')"
          [attr.x2]="of(node, 'x2')"
          [attr.y1]="of(node, 'y1')"
          [attr.y2]="of(node, 'y2')"
        />
      }
      @default {
        <svg:path [attr.d]="of(node, 'd')" />
      }
    }
  }\`,
})
export class HomeIcon {
  readonly homeIcon = input.required<IconName>()
  protected readonly attributes = ICON_ATTRIBUTES
  protected nodes(): IconNode {
    return ICONS[this.homeIcon()]
  }
  /** An element's attribute, or none where its drawing has not got it. */
  protected of(node: IconNode[number], name: string): string | null {
    return node[1][name] ?? null
  }
}

/**
 * The page a new project starts with: the design system as it was installed (the heading font in
 * the title, the body font under it, every colour as a dot) and what to do next. Replace it with
 * your own.
 */
@Component({
  selector: "app-home",
  imports: [SxDirective, HomeIcon],
  template: \`<div [sx]="home.page">
    <!-- One layout whatever way the page reads: the name at the left, the links at the right. -->
    <header [sx]="[home.frame, home.header]" dir="ltr">
      <a [sx]="home.brand" [href]="site">Kirana UI</a>
      <nav [sx]="home.nav" aria-label="Kirana UI">
        <a [sx]="home.navLink" [href]="site + '/docs'">Docs</a>
        <a
          [sx]="home.navIcon"
          [href]="kirana"
          aria-label="GitHub"
          title="GitHub"
        >
          <svg homeIcon="github" [sx]="home.icon"></svg>
        </a>
        <!--
          Light, dark or the system's, kept in a cookie (lib/theme.ts): an icon button and its
          menu, a popover the browser opens and closes (home.menu.ts). Which mode is ticked is
          CSS reading <html data-mode>.
        -->
        <button
          type="button"
          aria-label="Colour mode"
          title="Colour mode"
          aria-haspopup="menu"
          [attr.popovertarget]="menu"
          [sx]="home.trigger"
        >
          <svg homeIcon="sun" [sx]="home.sun"></svg>
          <svg homeIcon="moon" [sx]="home.moon"></svg>
        </button>
        <div
          [id]="menu"
          popover="auto"
          role="menu"
          tabindex="-1"
          aria-label="Colour mode"
          [sx]="home.menu"
          (beforetoggle)="placeMenu($event)"
          (toggle)="openMenu($event)"
          (keydown)="moveInMenu($event)"
        >
          <span [sx]="home.menuLabel">Colour mode</span>
          @for (entry of modes; track entry[0]) {
            <button
              type="button"
              role="menuitemradio"
              aria-checked="false"
              [value]="entry[0]"
              [attr.popovertarget]="menu"
              popovertargetaction="hide"
              [sx]="home.menuItem"
              (click)="chooseMode($event)"
            >
              {{ entry[1] }}
              <svg homeIcon="check" [sx]="home.ticks[entry[0]]"></svg>
            </button>
          }
        </div>
      </nav>
    </header>

    <main [sx]="[home.frame, home.hero]">
      <span [sx]="home.label" dir="auto">
        <span [sx]="home.dot" aria-hidden="true"></span>
        The design system is installed
      </span>
      <h1 [sx]="home.title" dir="auto">
        <span [sx]="home.word">Light</span> through every line of your styles.
      </h1>
      <p [sx]="home.lede" dir="auto">
        The tokens, the scales and every component you add live in this project
        as source. The title is in your heading font, this line in your body
        font.
      </p>
      <div [sx]="home.actions">
        <a [sx]="home.primary" [href]="site + '/docs/components'">
          Browse the components
          <svg homeIcon="arrow" [sx]="home.forward"></svg>
        </a>
        <a [sx]="home.secondary" [href]="docs">
          <svg homeIcon="book" [sx]="home.icon"></svg>
          Docs
        </a>
        <a [sx]="home.secondary" [href]="agents">
          <svg homeIcon="agent" [sx]="home.icon"></svg>
          For agents
        </a>
      </div>
    </main>

    <section [sx]="home.frame" aria-label="First steps">
      <div [sx]="home.steps">
        @for (step of steps; track step.title) {
          <article [sx]="home.step">
            <span [sx]="home.stepIcon">
              <svg [homeIcon]="step.icon" [sx]="home.stepGlyph"></svg>
            </span>
            <h2 [sx]="home.stepTitle" dir="auto">
              <a [sx]="home.stepLink" [href]="step.href">{{ step.title }}</a>
            </h2>
            <p [sx]="home.stepText" dir="auto">{{ step.text }}</p>
            <code [sx]="home.code" dir="ltr">{{ step.code }}</code>
          </article>
        }
        <div [sx]="home.palette">
          <p [sx]="home.paletteText" dir="auto">
            <span [sx]="home.paletteName">Your colours.</span> Each one a token
            with a light and a dark value.
          </p>
          <ul [sx]="home.dots" aria-label="The design's colours">
            @for (name of colours; track name) {
              <li [title]="name">
                <span
                  [sx]="[home.swatch, home.swatches[name]]"
                  role="img"
                  [attr.aria-label]="name"
                ></span>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>

    <div [sx]="home.spacer"></div>
    <footer [sx]="home.frame">
      <div [sx]="home.footer">
        <span dir="auto">Built with Kirana UI.</span>
        <span [sx]="home.footerLinks">
          <a [sx]="home.link" [href]="site + '/docs'">Docs</a>
          <a [sx]="home.link" [href]="kiranaUi">GitHub</a>
          <a [sx]="home.link" [href]="site + '/create'">Design your own</a>
        </span>
      </div>
    </footer>
  </div>\`,
})
export class Home {
  protected readonly home = home
  protected readonly site = SITE
  protected readonly kirana = KIRANA
  protected readonly kiranaUi = KIRANA_UI
  protected readonly docs = DOCS
  protected readonly agents = AGENTS
  protected readonly menu = MENU
  protected readonly modes = MODE_LABELS
  protected readonly steps = STEPS
  protected readonly colours = COLOURS
  protected readonly placeMenu = placeMenu
  protected readonly openMenu = openMenu
  protected readonly moveInMenu = moveInMenu
  protected readonly chooseMode = chooseMode
}
`

/** Kirana's mark, as the site serves it. */
export const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21.5 21.5" role="img" aria-label="Kirana"><defs><linearGradient id="kirana-stem" gradientUnits="userSpaceOnUse" x1="0.047" y1="16" x2="4.812" y2="0.824"><stop offset="0" stop-color="#06B6D4"/><stop offset="1" stop-color="#A5F3FC"/></linearGradient><linearGradient id="kirana-leg" gradientUnits="userSpaceOnUse" x1="20.603" y1="22.374" x2="8.177" y2="23.621"><stop offset="0" stop-color="#6366F1"/><stop offset="1" stop-color="#A5B4FC"/></linearGradient><linearGradient id="kirana-arm" gradientUnits="userSpaceOnUse" x1="5.596" y1="5.935" x2="9.739" y2="11.229"><stop offset="0" stop-color="#3B82F6"/><stop offset="1" stop-color="#93C5FD"/></linearGradient></defs><g transform="translate(2.75 0)"><path d="M0 16.5829L0 0A5 5 0 0 1 5 5L5 8.8131A55 55 0 0 0 1.1191 13.9874A8 8 0 0 0 0 16.5829Z" fill="url(#kirana-stem)" stroke="url(#kirana-stem)" stroke-width="0.2" stroke-linejoin="round"/><path d="M8.4322 9.8213L13.9389 13.8222A5 5 0 0 1 16 17.8673L16 21.5L7.3023 15.1808A3 3 0 0 1 8.4322 9.8213Z" fill="url(#kirana-leg)"/><path d="M0 16.5829A8 8 0 0 1 1.1191 13.9874A55 55 0 0 1 9.2279 4.3493A8 8 0 0 1 12.6708 2.4335A13 13 0 0 1 16 2A8 8 0 0 1 15.2857 5.3043A5 5 0 0 1 12.8439 7.7713L4.2366 11.7819A8 8 0 0 0 0 16.5829Z" fill="url(#kirana-arm)"/></g></svg>
`

/**
 * The same script as `MODE_SCRIPT` in `lib/theme.ts`, written out for a document that is not a
 * module's to fill (an `index.html`, a Blade view): the cookie's name is `MODE_COOKIE`'s.
 */
export const MODE_SCRIPT = `{const mode=document.cookie.match(/(?:^|; )theme=(light|dark|system)/)?.[1];if(mode){document.documentElement.dataset.mode=mode;const meta=document.querySelector('meta[name="color-scheme"]');if(meta&&mode!=="system")meta.content=mode}}`

/** A document's `<head>` lines for the favicon and the mode before the first paint. */
export const HEAD = `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <!-- Before the first paint: the saved colour mode on <html> (lib/theme.ts). -->
    <script>
      ${MODE_SCRIPT}
    </script>`

/**
 * The project's own theme (`lib/brand.ts`): colours, fonts, the text's scale and the corners'
 * radius over the design its preset chose, as Kirana themes of the design system's tokens. A
 * template puts it on `<body>`, where it outranks the design's values on `<html>` and popups read
 * it. It is the project's file, not an installed one, so `kirana-style ui` never writes it.
 */
const BRAND = `/**
 * Your theme: this project's own colours, fonts, text size and corners, over the design its
 * preset chose (\`kirana.config.ts\`). It is yours to edit: \`kirana-style ui\` never writes this
 * file, so \`ui add\`, \`ui update\` and \`ui preset\` leave it as it is. Change the design here,
 * not in \`lib/kirana\`, which the registry owns and rewrites.
 *
 * Each is a Kirana theme of the design system's tokens, put on \`<body>\`: there it outranks the
 * design's own values, which are set on \`<html>\`, and the popups drawn at the end of the page
 * read it too. Give a token a value to change it; a colour is a light and dark pair.
 * __SITE__/docs/design-system/theming
 */
import { defineTheme } from "@kirana-style/core"

import { font, radiusBase, theme } from "@/lib/kirana/tokens"

/** The colours, by token: \`primary\`, \`background\`, \`muted\`, \`border\` … */
const colours = defineTheme(theme, {
  // primary: { light: "oklch(0.55 0.2 260)", dark: "oklch(0.72 0.15 260)" },
  // primaryForeground: "oklch(0.985 0 0)",
})

/**
 * The body's and the headings' families: set \`heading\` beside \`sans\`, since headings take the
 * design's family from \`<html>\` otherwise. A family of your own needs its font loaded too.
 *
 * \`scale\` multiplies every text size, the components' and the page's: 1 is the design's own.
 * A family that reads small beside Inter takes a little more: \`"1.0625"\` draws 14px text at
 * 14.875px.
 */
const fonts = defineTheme(font, {
  // sans: '"Source Sans 3 Variable", sans-serif',
  // heading: '"Source Serif 4 Variable", serif',
  // scale: "1.0625",
})

/** The radius every corner derives from. */
const corners = defineTheme(radiusBase, {
  // value: "0.75rem",
})

export const brand = [colours, fonts, corners]
`.replace("__SITE__", SITE)

const under = (source: string) => (source === "." ? "" : `${source}/`)

/** What every framework's page stands on, under `source` (`src`, `app`, `.`). */
function shared(source: string): Record<string, string> {
  const at = under(source)
  return {
    [`${at}components/home.styles.ts`]: HOME_STYLES,
    [`${at}components/home.icons.ts`]: HOME_ICONS,
    [`${at}components/home.content.ts`]: HOME_CONTENT,
    [`${at}components/home.menu.ts`]: HOME_MENU,
    [`${at}lib/theme.ts`]: THEME,
    [`${at}lib/brand.ts`]: BRAND,
  }
}

/**
 * React's starter: the page as `components/home.tsx`. `client` marks it a client component,
 * where the framework renders server components by default (Next.js).
 */
export function reactStarter(
  source: string,
  options: { client?: boolean } = {}
): Record<string, string> {
  return {
    ...shared(source),
    [`${under(source)}components/home.tsx`]: options.client
      ? `"use client"\n\n${REACT}`
      : REACT,
  }
}

/** Vue's: `components/Home.vue`. */
export const vueStarter = (source: string): Record<string, string> => ({
  ...shared(source),
  [`${under(source)}components/Home.vue`]: VUE,
})

/** Svelte's: `components/Home.svelte`. */
export const svelteStarter = (source: string): Record<string, string> => ({
  ...shared(source),
  [`${under(source)}components/Home.svelte`]: SVELTE,
})

/** Solid's: `components/home.tsx`, `Dynamic` from `web` (`solid-js/web`, Solid 2's `@solidjs/web`). */
export const solidStarter = (
  source: string,
  web = "solid-js/web"
): Record<string, string> => ({
  ...shared(source),
  [`${under(source)}components/home.tsx`]: SOLID.replace("solid-js/web", web),
})

/** Angular's: `components/home.ts`, the `Home` component (`<app-home />`) and its icon. */
export const angularStarter = (source: string): Record<string, string> => ({
  ...shared(source),
  [`${under(source)}components/home.ts`]: ANGULAR,
})
