/**
 * The page a new project starts with, and what it needs: the design system shown as it was
 * installed (a title in the heading font, the body font under it, the colours as swatches, soft
 * glows of the primary and a chart colour, three first steps each with an icon), links to the
 * site's docs and to GitHub, a light, dark and system menu (a popover drawn as the design's menus
 * are, solid, inverted or glass) kept in a cookie as the site's dark-mode guide keeps it, every
 * colour of the design as a strip of dots, and a favicon. It uses no component, since none is installed when
 * `init` ends, and draws its few icons itself (`home.icons.ts`), since the icon library comes
 * with the first component; a file of the project's own imports another by a relative path, so a
 * workspace's aliases leave it alone (`compose.ts`).
 *
 * The styles, the icons and the mode are plain TypeScript, the same for every framework; the
 * markup is React's, and each React skeleton places it (`reactStarter`). The other frameworks
 * still have the welcome line (`WELCOME` in `app.ts`).
 */
import { SITE } from "./catalog.ts"

/** \`lib/theme.ts\`: the guide's step 2, and the script its step 5 puts in a static document. */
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

/** `components/home.styles.ts`. */
export const HOME_STYLES = `import { css } from "@kirana-style/core"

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
import { alpha, font, radius, theme } from "@/lib/kirana/tokens"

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

/** A link drawn as a button: the two calls to action. */
const action = {
  display: "inline-flex",
  alignItems: "center",
  gap: space[2],
  height: space[10],
  paddingInline: space[5],
  borderRadius: radius.lg,
  borderWidth: "1px",
  fontSize: fontSize.sm,
  lineHeight: lineHeight.sm,
  fontWeight: fontWeight.medium,
  textDecoration: "none",
  transitionProperty: "background-color",
  transitionDuration: "150ms",
  ...focus,
} as const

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
  primary: css({
    ...action,
    borderColor: "transparent",
    backgroundColor: { base: theme.primary, ":hover": alpha.primary80 },
    color: theme.primaryForeground,
  }),
  secondary: css({
    ...action,
    borderColor: theme.border,
    backgroundColor: { base: theme.background, ":hover": theme.muted },
    color: theme.foreground,
  }),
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
export const HOME_ICONS = `/**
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
  pen: [
    ["path", { d: "M13 21h8" }],
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
      },
    ],
  ],
  check: [["path", { d: "M20 6 9 17l-5-5" }]],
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
`

const HOME =
  `import { createElement, useRef, useSyncExternalStore } from "react"
import type { Sx } from "@kirana-style/core"

import { MODES, readMode, saveMode } from "../lib/theme"
import type { Mode } from "../lib/theme"
import { ICONS } from "./home.icons"
import type { IconName } from "./home.icons"
import { home } from "./home.styles"

const SITE = "__SITE__"
const GITHUB = "https://github.com/kirana-style/kirana-ui"

const MODE_LABELS: Record<Mode, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
}
/** The design's colours, each by its token's name in \`theme\`. */
const COLOURS = [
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

/** What to do first, each with the command or the place it names. */
const STEPS: { icon: IconName; title: string; text: string; code: string }[] = [
  {
    icon: "blocks",
    title: "Add a component",
    text: "It arrives as source in this project, yours to edit.",
    code: "kirana-style ui add button",
  },
  {
    icon: "palette",
    title: "Change the design",
    text: "One code moves every colour, radius and font at once.",
    code: "kirana-style ui preset <code>",
  },
  {
    icon: "pen",
    title: "Write a style",
    text: "A css() handle passed as sx, its values the design's tokens.",
    code: "@/lib/kirana/tokens",
  },
]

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

/** Tells the switch that the mode changed; the cookie has no event of its own. */
const CHANGED = "kirana-mode"
const subscribe = (listener: () => void) => {
  window.addEventListener(CHANGED, listener)
  return () => window.removeEventListener(CHANGED, listener)
}

const MENU = "kirana-mode-menu"

/**
 * Light, dark or the system's, kept in a cookie (\`lib/theme.ts\`): an icon button and its menu,
 * a popover the browser opens and closes. Which mode is ticked is CSS reading
 * \`<html data-mode>\`; the state here only tells assistive technology the same.
 */
function ModeMenu() {
  const chosen = useSyncExternalStore(
    subscribe,
    () => readMode(document.cookie),
    () => "system" as Mode
  )
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const items = () => [...(menu.current?.querySelectorAll("button") ?? [])]
  return (
    <>
      <button
        ref={trigger}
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
        ref={menu}
        id={MENU}
        popover="auto"
        role="menu"
        aria-label="Colour mode"
        sx={home.menu}
        // Under its button, their end edges in line; then the chosen mode takes the focus.
        onBeforeToggle={(event) => {
          if (event.newState !== "open" || !trigger.current) return
          const box = trigger.current.getBoundingClientRect()
          event.currentTarget.style.top = \`\${box.bottom + 6}px\`
          event.currentTarget.style.right = \`\${window.innerWidth - box.right}px\`
        }}
        onToggle={(event) => {
          if (event.newState === "open") items()[MODES.indexOf(chosen)]?.focus()
        }}
        onKeyDown={(event) => {
          const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
          if (!step) return
          event.preventDefault()
          const all = items()
          const at = all.indexOf(document.activeElement as HTMLButtonElement)
          all[(at + step + all.length) % all.length]?.focus()
        }}
      >
        <span sx={home.menuLabel}>Colour mode</span>
        {MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            role="menuitemradio"
            aria-checked={chosen === mode}
            popoverTarget={MENU}
            popoverTargetAction="hide"
            sx={home.menuItem}
            onClick={() => {
              saveMode(mode)
              window.dispatchEvent(new Event(CHANGED))
            }}
          >
            {MODE_LABELS[mode]}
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
          <a sx={home.navIcon} href={GITHUB} aria-label="GitHub" title="GitHub">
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
          <a sx={home.secondary} href={\`\${SITE}/docs\`}>
            Read the docs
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
                {step.title}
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
            <a sx={home.link} href={GITHUB}>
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
`.replace("__SITE__", SITE)

/** Kirana's mark, as the site serves it. */
export const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21.5 21.5" role="img" aria-label="Kirana"><defs><linearGradient id="kirana-stem" gradientUnits="userSpaceOnUse" x1="0.047" y1="16" x2="4.812" y2="0.824"><stop offset="0" stop-color="#D9A01E"/><stop offset="1" stop-color="#F4CF70"/></linearGradient><linearGradient id="kirana-leg" gradientUnits="userSpaceOnUse" x1="20.603" y1="22.374" x2="8.177" y2="23.621"><stop offset="0" stop-color="#2E7FB2"/><stop offset="1" stop-color="#8FC1DE"/></linearGradient><linearGradient id="kirana-arm" gradientUnits="userSpaceOnUse" x1="5.596" y1="5.935" x2="9.739" y2="11.229"><stop offset="0" stop-color="#5E8F3E"/><stop offset="1" stop-color="#AFCB86"/></linearGradient></defs><g transform="translate(2.75 0)"><path d="M0 16.5829L0 0A5 5 0 0 1 5 5L5 8.8131A55 55 0 0 0 1.1191 13.9874A8 8 0 0 0 0 16.5829Z" fill="url(#kirana-stem)" stroke="url(#kirana-stem)" stroke-width="0.2" stroke-linejoin="round"/><path d="M8.4322 9.8213L13.9389 13.8222A5 5 0 0 1 16 17.8673L16 21.5L7.3023 15.1808A3 3 0 0 1 8.4322 9.8213Z" fill="url(#kirana-leg)"/><path d="M0 16.5829A8 8 0 0 1 1.1191 13.9874A55 55 0 0 1 9.2279 4.3493A8 8 0 0 1 12.6708 2.4335A13 13 0 0 1 16 2A8 8 0 0 1 15.2857 5.3043A5 5 0 0 1 12.8439 7.7713L4.2366 11.7819A8 8 0 0 0 0 16.5829Z" fill="url(#kirana-arm)"/></g></svg>
`

/**
 * The same script as \`MODE_SCRIPT\` in \`lib/theme.ts\`, written out for a document that is not a
 * module's to fill (an \`index.html\`, a Blade view): the cookie's name is \`MODE_COOKIE\`'s.
 */
export const MODE_SCRIPT = `{const mode=document.cookie.match(/(?:^|; )theme=(light|dark|system)/)?.[1];if(mode){document.documentElement.dataset.mode=mode;const meta=document.querySelector('meta[name="color-scheme"]');if(meta&&mode!=="system")meta.content=mode}}`

/**
 * React's starter under \`source\` (\`src\`, \`app\`, \`.\`): the page as \`components/home.tsx\` with its
 * styles beside it, and \`lib/theme.ts\`. \`client\` marks the page a client component, where the
 * framework renders server components by default (Next.js).
 */
export function reactStarter(
  source: string,
  options: { client?: boolean } = {}
): Record<string, string> {
  const at = source === "." ? "" : `${source}/`
  return {
    [`${at}components/home.tsx`]: options.client
      ? `"use client"\n\n${HOME}`
      : HOME,
    [`${at}components/home.styles.ts`]: HOME_STYLES,
    [`${at}components/home.icons.ts`]: HOME_ICONS,
    [`${at}lib/theme.ts`]: THEME,
  }
}
