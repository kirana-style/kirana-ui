import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** What every button here shares: the key's size, its corner and its ring. */
const key = {
  display: "inline-flex",
  height: "2.25rem",
  alignItems: "center",
  justifyContent: "center",
  margin: "0",
  paddingBlock: "0",
  paddingInline: "0.875rem",
  borderWidth: "1px",
  borderStyle: "solid",
  borderRadius: "0.625rem",
  fontFamily: "inherit",
  fontSize: "inherit",
  lineHeight: "inherit",
  fontWeight: "500",
  whiteSpace: "nowrap",
  cursor: "pointer",
  transitionProperty: "background-color, border-color, opacity",
  transitionDuration: "150ms",
  transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  outlineWidth: "2px",
  outlineStyle: { base: "none", ":focus-visible": "solid" },
  outlineColor: theme.ring,
  outlineOffset: "2px",
} as const

/** Outlined, on the surface. */
const secondary = {
  ...key,
  borderColor: theme.line,
  backgroundColor: {
    base: theme.surface,
    ":hover": theme.raised,
    ":active": theme.line,
  },
} as const

export default {
  // The trigger says in red what it leads to.
  trigger: css({ ...secondary, color: theme.danger }),
  backdrop: css({
    position: "fixed",
    inset: "0",
    backgroundColor: "rgb(0 0 0 / 0.4)",
    // What it animates in from, and out to.
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    transitionProperty: "opacity",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  // It floats over the page: the shadow of what floats.
  popup: css({
    position: "fixed",
    top: "50%",
    left: "50%",
    width: "22rem",
    maxWidth: "calc(100vw - 2rem)",
    padding: "1.5rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
    boxShadow: theme.shadow,
    translate: "-50% -50%",
    opacity: { "[data-starting-style]": "0", "[data-ending-style]": "0" },
    scale: { "[data-starting-style]": "0.96", "[data-ending-style]": "0.96" },
    transitionProperty: "opacity, scale",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  title: css({
    margin: "0",
    fontSize: "1rem",
    lineHeight: "1.5rem",
    fontWeight: "600",
  }),
  description: css({
    marginBlockStart: "0.25rem",
    marginBlockEnd: "0",
    marginInline: "0",
    color: theme.quiet,
  }),
  actions: css({
    display: "flex",
    justifyContent: "flex-end",
    gap: "0.5rem",
    marginBlockStart: "1.5rem",
  }),
  cancel: css({ ...secondary, color: theme.ink }),
  // The primary action, in the colour of danger.
  confirm: css({
    ...key,
    borderColor: theme.danger,
    backgroundColor: theme.danger,
    color: theme.onAccent,
    opacity: { ":hover": "0.9", ":active": "0.8" },
  }),
}
