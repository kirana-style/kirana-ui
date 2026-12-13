import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

const ring = {
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

export default {
  // A key that holds the others 0.25rem in, so theirs is 0.625rem less 0.25rem.
  root: css({
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.625rem",
    backgroundColor: theme.surface,
  }),
  group: css({ display: "flex", gap: "0.25rem" }),
  // A toggle, a button and a link of the toolbar: the small quiet button, at 0.375rem. A toggle
  // while it is pressed is raised, with a hairline.
  item: css({
    ...ring,
    display: "inline-flex",
    height: "1.75rem",
    alignItems: "center",
    justifyContent: "center",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: "transparent", "[data-pressed]": theme.line },
    borderRadius: "0.375rem",
    backgroundColor: {
      base: "transparent",
      ":hover": theme.raised,
      ":active": theme.line,
      "[data-pressed]": theme.raised,
    },
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontWeight: "500",
    whiteSpace: "nowrap",
    textDecorationLine: "none",
    cursor: "pointer",
    transitionProperty: "background-color, border-color, opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  separator: css({
    alignSelf: "stretch",
    width: "1px",
    margin: "0.25rem",
    backgroundColor: theme.line,
  }),
  // The field, as small as the buttons beside it and with their corner.
  input: css({
    ...ring,
    width: "3rem",
    height: "1.75rem",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.5rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: theme.line, ":hover": theme.quiet },
    borderRadius: "0.375rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    fontVariantNumeric: "tabular-nums",
    textAlign: "center",
    transitionProperty: "border-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
