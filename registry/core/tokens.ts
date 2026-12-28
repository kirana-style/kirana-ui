/**
 * The design system's variable tokens: one custom property each, declared with the default
 * design (Neutral, Inter, a 0.625rem radius, text at its own size) and with every other design's
 * values under conditions on `<html>`, their `when` (the colour axes' modules and `root.ts`).
 * Kirana declares both in its tokens layer, so a theme of these tokens outranks the design wherever
 * it is applied, `<html>` included: a project's own theme (`lib/brand.ts`) sits there. Components
 * read these and never know which design is on.
 *
 * The names are shadcn/ui's variables in camel case (`--primary-foreground`, `theme.primaryForeground`).
 *
 * A token that reads another is in a group of its own (the headings' family reads the body's, the
 * menu accent's colours the theme's), and the groups are joined in one object (`theme`, `font`),
 * which components and themes read as one. Kirana 0.4.12 can write each as one group, with a
 * function given the group's own tokens; Kirana 0.4.11 cannot compile that, and `ui add` gives this
 * module to every project, whichever release it is on.
 */
import { defineTokens } from "@kirana-style/core"

import { on } from "./axes"
import { baseColorWhen } from "./base-colors"
import { chartColorWhen } from "./chart-colors"
import { FONT_INFO, RADIUS_VALUES } from "./config"
import { neutral } from "./neutral"
import { fontWhen, headingWhen, radiusWhen } from "./root"
import { themeWhen } from "./themes"

/** The theme's colours: the primary and secondary colours and the sidebar's primary. */
const hues = defineTokens("themeHue", neutral.theme, {
  variable: true,
  when: themeWhen,
})

/**
 * The base colour's: the background, the text, the borders and every muted surface. The menu
 * accent's `bold` makes the accent the primary colour, under every base colour: written after them,
 * it wins where both hold, and read from the theme's tokens, it follows a theme of `primary`.
 */
const surfaces = defineTokens("theme", neutral.baseColor, {
  variable: true,
  when: {
    ...baseColorWhen,
    [on.menuAccent.bold]: {
      accent: hues.primary,
      accentForeground: hues.primaryForeground,
    },
  },
})

/** The chart colour's five series. */
const charts = defineTokens("themeChart", neutral.chartColor, {
  variable: true,
  when: chartColorWhen,
})

/** The colours: shadcn/ui's custom properties, each a `light-dark()` pair. */
export const theme = { ...surfaces, ...hues, ...charts }

/** The one radius every corner derives from, which the radius axis and the styles change (`root.ts`). */
export const radiusBase = defineTokens(
  "radiusBase",
  { value: RADIUS_VALUES.default },
  { variable: true, when: radiusWhen }
)

/**
 * The corner radii, derived from the base as shadcn/ui's `@theme inline` derives them
 * (sm ×0.6, md ×0.8, lg ×1, xl ×1.4, 2xl ×1.8, 3xl ×2.2, 4xl ×2.6). Each stays a `calc()` over
 * the base, so a change of radius on `<html>` reaches every corner.
 */
export const radius = defineTokens(
  "radius",
  {
    sm: `calc(${radiusBase.value} * 0.6)`,
    md: `calc(${radiusBase.value} * 0.8)`,
    lg: radiusBase.value,
    xl: `calc(${radiusBase.value} * 1.4)`,
    "2xl": `calc(${radiusBase.value} * 1.8)`,
    "3xl": `calc(${radiusBase.value} * 2.2)`,
    "4xl": `calc(${radiusBase.value} * 2.6)`,
    full: "calc(infinity * 1px)",
  },
  { variable: true }
)

/**
 * The body's family, which the font axis changes (`root.ts`), and `scale`, the ratio every text
 * size is multiplied by: 1 draws each size as the design gives it, and a family that reads small at
 * the same size takes a little more (`"1.0625"`).
 */
const body = defineTokens(
  "font",
  { sans: FONT_INFO.inter.family, scale: "1" },
  { variable: true, when: fontWhen }
)

/**
 * The headings' family: the body's, unless the heading font axis names another. A theme of `sans`
 * carries the headings with it; the design's own heading font, and a theme's `heading`, still win.
 */
const headings = defineTokens(
  "fontHeading",
  { heading: body.sans },
  { variable: true, when: headingWhen }
)

/** The families and the text's scale, as one group: `font.sans`, `font.heading`, `font.scale`. */
export const font = { ...body, ...headings }

/**
 * The type scale: each step a size times `font.scale`, so one value rescales every component's
 * text. Each stays a `calc()` over the ratio, which a theme of `font` reaches wherever it is
 * applied; at 1 it computes to the size itself. The line height paired with a step (`lineHeight`
 * in `scales.ts`) is a ratio, so it follows.
 */
export const fontSize = defineTokens(
  "fontSize",
  {
    xs: `calc(0.75rem * ${font.scale})`,
    sm: `calc(0.875rem * ${font.scale})`,
    base: `calc(1rem * ${font.scale})`,
    lg: `calc(1.125rem * ${font.scale})`,
    xl: `calc(1.25rem * ${font.scale})`,
    "2xl": `calc(1.5rem * ${font.scale})`,
    "3xl": `calc(1.875rem * ${font.scale})`,
    "4xl": `calc(2.25rem * ${font.scale})`,
    "5xl": `calc(3rem * ${font.scale})`,
    "6xl": `calc(3.75rem * ${font.scale})`,
    "7xl": `calc(4.5rem * ${font.scale})`,
    "8xl": `calc(6rem * ${font.scale})`,
    "9xl": `calc(8rem * ${font.scale})`,
  },
  { variable: true }
)

/**
 * Translucent derivatives of the colours, replacing Tailwind's `bg-primary/80`: each a
 * `color-mix()` over the colour's variable, so it follows the design and the mode. Only the ones a
 * component uses are here; adding one is a design decision.
 */
export const alpha = defineTokens(
  "alpha",
  {
    background10: `color-mix(in oklab, ${theme.background} 10%, transparent)`,
    background20: `color-mix(in oklab, ${theme.background} 20%, transparent)`,
    foreground5: `color-mix(in oklab, ${theme.foreground} 5%, transparent)`,
    foreground10: `color-mix(in oklab, ${theme.foreground} 10%, transparent)`,
    foreground70: `color-mix(in oklab, ${theme.foreground} 70%, transparent)`,
    foreground60: `color-mix(in oklab, ${theme.foreground} 60%, transparent)`,
    mutedForeground10: `color-mix(in oklab, ${theme.mutedForeground} 10%, transparent)`,
    primary5: `color-mix(in oklab, ${theme.primary} 5%, transparent)`,
    primary10: `color-mix(in oklab, ${theme.primary} 10%, transparent)`,
    primary20: `color-mix(in oklab, ${theme.primary} 20%, transparent)`,
    primary30: `color-mix(in oklab, ${theme.primary} 30%, transparent)`,
    primary40: `color-mix(in oklab, ${theme.primary} 40%, transparent)`,
    primary80: `color-mix(in oklab, ${theme.primary} 80%, transparent)`,
    secondary80: `color-mix(in oklab, ${theme.secondary} 80%, transparent)`,
    muted20: `color-mix(in oklab, ${theme.muted} 20%, transparent)`,
    muted30: `color-mix(in oklab, ${theme.muted} 30%, transparent)`,
    muted50: `color-mix(in oklab, ${theme.muted} 50%, transparent)`,
    destructive10: `color-mix(in oklab, ${theme.destructive} 10%, transparent)`,
    destructive20: `color-mix(in oklab, ${theme.destructive} 20%, transparent)`,
    destructive30: `color-mix(in oklab, ${theme.destructive} 30%, transparent)`,
    destructive40: `color-mix(in oklab, ${theme.destructive} 40%, transparent)`,
    destructive90: `color-mix(in oklab, ${theme.destructive} 90%, transparent)`,
    destructive70: `color-mix(in oklab, ${theme.destructive} 70%, transparent)`,
    destructive50: `color-mix(in oklab, ${theme.destructive} 50%, transparent)`,
    input20: `color-mix(in oklab, ${theme.input} 20%, transparent)`,
    input30: `color-mix(in oklab, ${theme.input} 30%, transparent)`,
    input40: `color-mix(in oklab, ${theme.input} 40%, transparent)`,
    input50: `color-mix(in oklab, ${theme.input} 50%, transparent)`,
    input80: `color-mix(in oklab, ${theme.input} 80%, transparent)`,
    input90: `color-mix(in oklab, ${theme.input} 90%, transparent)`,
    popover70: `color-mix(in oklab, ${theme.popover} 70%, transparent)`,
    border50: `color-mix(in oklab, ${theme.border} 50%, transparent)`,
    ring30: `color-mix(in oklab, ${theme.ring} 30%, transparent)`,
    ring50: `color-mix(in oklab, ${theme.ring} 50%, transparent)`,
    sidebarForeground70: `color-mix(in oklab, ${theme.sidebarForeground} 70%, transparent)`,
  },
  { variable: true }
)

/**
 * What shadcn/ui wrote with `dark:`, named by intent: one token, one `light-dark()` value, where
 * the light and dark halves differ in structure rather than in palette (a control is transparent in
 * light mode and a translucent fill in dark).
 */
export const surface = defineTokens(
  "surface",
  {
    /** A form control's fill: `bg-transparent dark:bg-input/30`. */
    control: `light-dark(transparent, ${alpha.input30})`,
    /** A card's outline in Luma and Rhea: `ring-foreground/5 dark:ring-foreground/10`. */
    ringSoft: `light-dark(${alpha.foreground5}, ${alpha.foreground10})`,
    /** A tab's text: `text-foreground/60 dark:text-muted-foreground`. */
    tabText: `light-dark(${alpha.foreground60}, ${theme.mutedForeground})`,
    /** The chosen tab's edge: `dark:data-active:border-input`. */
    tabActiveBorder: `light-dark(transparent, ${theme.input})`,
    /** Mira's sidebar input: `bg-muted/20 dark:bg-muted/30`. */
    mutedSoft: `light-dark(${alpha.muted20}, ${alpha.muted30})`,
    /** Mira's control fill: `bg-input/20 dark:bg-input/30`. */
    controlSoft: `light-dark(${alpha.input20}, ${alpha.input30})`,
    /** Its fill on hover: `dark:hover:bg-input/50`. */
    controlHover: `light-dark(transparent, ${alpha.input50})`,
    /** Disabled: `disabled:bg-input/50 dark:disabled:bg-input/80`. */
    controlDisabled: `light-dark(${alpha.input50}, ${alpha.input80})`,
    /** Border of anything failing validation: `aria-invalid:border-destructive dark:…/50`. */
    borderInvalid: `light-dark(${theme.destructive}, ${alpha.destructive50})`,
    /** Its ring: `aria-invalid:ring-destructive/20 dark:…/40`. */
    ringInvalid: `light-dark(${alpha.destructive20}, ${alpha.destructive40})`,
    /** A ghost control's hover: `hover:bg-muted dark:hover:bg-muted/50`. */
    hover: `light-dark(${theme.muted}, ${alpha.muted50})`,
    /** The outline button: `border-border dark:border-input`, `bg-background dark:bg-input/30` … */
    outlineBorder: `light-dark(${theme.border}, ${theme.input})`,
    outlineBackground: `light-dark(${theme.background}, ${alpha.input30})`,
    outlineHover: `light-dark(${theme.muted}, ${alpha.input50})`,
    /**
     * An outline button whose popup is open: `muted` in light, but in dark the original's
     * `dark:bg-input/30` outranks `aria-expanded:bg-muted`, so it keeps its resting fill.
     */
    outlineExpanded: `light-dark(${theme.muted}, ${alpha.input30})`,
    /** Mira's outline button on hover: `hover:bg-input/50`, which `dark:bg-input/30` outranks in dark. */
    outlineHoverInput: `light-dark(${alpha.input50}, ${alpha.input30})`,
    /** Luma's and Rhea's outline button: `bg-background dark:bg-transparent`. */
    outlineQuiet: `light-dark(${theme.background}, transparent)`,
    /** Luma's, Rhea's and Sera's on hover: `hover:bg-muted dark:hover:bg-input/30`. */
    outlineQuietHover: `light-dark(${theme.muted}, ${alpha.input30})`,
    /** Luma's and Rhea's open: `aria-expanded:bg-muted`, which `dark:bg-transparent` outranks in dark. */
    outlineQuietExpanded: `light-dark(${theme.muted}, transparent)`,
    /** A destructive control is tinted, not filled: `bg-destructive/10 dark:…/20`, hover /20 and /30. */
    destructiveSoft: `light-dark(${alpha.destructive10}, ${alpha.destructive20})`,
    destructiveSoftHover: `light-dark(${alpha.destructive20}, ${alpha.destructive30})`,
    /** A chosen card-like label: `has-data-checked:bg-primary/5 dark:…/10`, border `/30` and `/20`. */
    checkedSoft: `light-dark(${alpha.primary5}, ${alpha.primary10})`,
    checkedSoftBorder: `light-dark(${alpha.primary30}, ${alpha.primary20})`,
  },
  { variable: true }
)
