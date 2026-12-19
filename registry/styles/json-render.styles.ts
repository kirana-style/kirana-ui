/**
 * What json-render's catalog (`lib/json-render.ts`) draws that no registry component does: its
 * layout (Stack, Grid), its text (Heading, Text, Link), an image and its placeholder, and the few
 * arrangements its components add around the registry's own (a card's width, a slider's label and
 * value). The same in every style: the components it wraps carry each style's look, and these read
 * the tokens every style reassigns.
 */
import { css, recipe } from "@kirana-style/core"

import {
  containerSize,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  space,
  spacing,
} from "../core/scales"
import { radius, theme } from "../core/tokens"

export const jsonRender = {
  // The surface a spec renders into: as wide as its container, the root element inside it.
  surface: css({ width: "100%", minWidth: 0 }),

  // Stack: a column by default, each child its width; a row wraps, its children centred across it.
  stack: recipe({
    base: { display: "flex", minWidth: 0 },
    variants: {
      direction: {
        vertical: { flexDirection: "column" },
        horizontal: { flexDirection: "row", flexWrap: "wrap" },
      },
      gap: {
        none: { gap: "0" },
        sm: { gap: space[2] },
        md: { gap: space[3] },
        lg: { gap: space[4] },
        xl: { gap: space[6] },
      },
      align: {
        start: { alignItems: "flex-start" },
        center: { alignItems: "center" },
        end: { alignItems: "flex-end" },
        stretch: { alignItems: "stretch" },
      },
      justify: {
        start: { justifyContent: "flex-start" },
        center: { justifyContent: "center" },
        end: { justifyContent: "flex-end" },
        between: { justifyContent: "space-between" },
        around: { justifyContent: "space-around" },
      },
    },
  }),

  // Grid: 1 to 6 equal columns.
  grid: recipe({
    base: { display: "grid", minWidth: 0 },
    variants: {
      columns: {
        "1": { gridTemplateColumns: "repeat(1, minmax(0, 1fr))" },
        "2": { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
        "3": { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
        "4": { gridTemplateColumns: "repeat(4, minmax(0, 1fr))" },
        "5": { gridTemplateColumns: "repeat(5, minmax(0, 1fr))" },
        "6": { gridTemplateColumns: "repeat(6, minmax(0, 1fr))" },
      },
      gap: {
        sm: { gap: space[2] },
        md: { gap: space[3] },
        lg: { gap: space[4] },
        xl: { gap: space[6] },
      },
    },
  }),

  // A card's width: sm, md and lg cap it, full (the default) fills its container.
  card: recipe({
    base: {},
    variants: {
      maxWidth: {
        sm: { width: "100%", maxWidth: containerSize.xs },
        md: { width: "100%", maxWidth: containerSize.sm },
        lg: { width: "100%", maxWidth: containerSize.md },
        full: { width: "100%" },
      },
      centered: {
        true: { marginInline: "auto" },
        false: {},
      },
    },
  }),
  // A card's children, a column.
  cardContent: css({
    display: { "*": null, base: "flex" },
    flexDirection: { "*": null, base: "column" },
    gap: { "*": null, base: space[3] },
  }),

  heading: recipe({
    base: {
      margin: "0",
      textAlign: "start",
      color: theme.foreground,
      textWrap: "balance",
    },
    variants: {
      level: {
        h1: {
          fontSize: fontSize["2xl"],
          lineHeight: lineHeight["2xl"],
          fontWeight: fontWeight.bold,
        },
        h2: {
          fontSize: fontSize.lg,
          lineHeight: lineHeight.lg,
          fontWeight: fontWeight.semibold,
        },
        h3: {
          fontSize: fontSize.base,
          lineHeight: lineHeight.base,
          fontWeight: fontWeight.semibold,
        },
        h4: {
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
          fontWeight: fontWeight.semibold,
        },
      },
    },
  }),

  text: recipe({
    base: { margin: "0", textAlign: "start" },
    variants: {
      variant: {
        body: { fontSize: fontSize.sm, lineHeight: lineHeight.sm },
        caption: { fontSize: fontSize.xs, lineHeight: lineHeight.xs },
        muted: {
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
          color: theme.mutedForeground,
        },
        lead: {
          fontSize: fontSize.xl,
          lineHeight: lineHeight.xl,
          color: theme.mutedForeground,
        },
        code: {
          width: "fit-content",
          fontFamily: fontFamily.mono,
          fontSize: fontSize.sm,
          lineHeight: lineHeight.sm,
          backgroundColor: theme.muted,
          paddingInline: spacing(1.5),
          paddingBlock: spacing(0.5),
          borderRadius: radius.sm,
        },
      },
    },
  }),

  link: css({
    width: "fit-content",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.medium,
    color: theme.primary,
    textDecorationLine: "underline",
    textUnderlineOffset: "4px",
  }),
  // Text that holds a tooltip: dotted underneath, so it reads as having more to say.
  hint: css({
    width: "fit-content",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    textDecorationLine: "underline",
    textDecorationStyle: "dotted",
    textUnderlineOffset: "4px",
    cursor: "help",
  }),

  image: css({
    display: "block",
    maxWidth: "100%",
    height: "auto",
    borderRadius: radius.md,
  }),
  // An image without its source: its alt text in a box of its size.
  imagePlaceholder: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    maxWidth: "100%",
    borderWidth: "1px",
    borderColor: theme.border,
    borderRadius: radius.md,
    backgroundColor: theme.muted,
    color: theme.mutedForeground,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  }),

  // A label and its value at either end of a row: a slider's.
  row: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: space[2],
  }),
  // A label beside what it labels: a spinner's.
  inline: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
  }),
  muted: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
    fontVariantNumeric: "tabular-nums",
  }),

  // A spinner's three sizes, over the registry's own.
  spinner: recipe({
    base: {},
    variants: {
      size: {
        sm: {
          width: { "*": null, base: space[4] },
          height: { "*": null, base: space[4] },
        },
        md: {
          width: { "*": null, base: space[6] },
          height: { "*": null, base: space[6] },
        },
        lg: {
          width: { "*": null, base: space[8] },
          height: { "*": null, base: space[8] },
        },
      },
    },
  }),
  // A skeleton drawn round, a person's picture while it loads.
  round: css({ borderRadius: { "*": null, base: radius.full } }),

  // A collapsible's trigger, the width of its section.
  collapsibleTrigger: css({
    width: { "*": null, base: "100%" },
    justifyContent: { "*": null, base: "space-between" },
  }),
  collapsibleContent: css({ paddingTop: space[2] }),

  // A carousel's card, three quarters of the row so the next one shows.
  carouselItem: css({ flexBasis: { "*": null, base: "75%" } }),
  carouselCard: css({
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: space[1],
    padding: space[4],
    borderWidth: "1px",
    borderColor: theme.border,
    borderRadius: radius.lg,
    backgroundColor: theme.card,
    color: theme.cardForeground,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
  carouselTitle: css({ margin: "0", fontWeight: fontWeight.semibold }),
  carouselDescription: css({ margin: "0", color: theme.mutedForeground }),

  // A dialog's or drawer's children, a column under its header.
  body: css({
    display: "flex",
    flexDirection: "column",
    gap: space[3],
  }),
  drawerBody: css({
    display: "flex",
    flexDirection: "column",
    gap: space[3],
    padding: space[4],
  }),
}
