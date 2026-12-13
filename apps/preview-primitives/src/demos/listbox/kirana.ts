import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A box that holds the rows, 0.25rem in.
  root: css({
    display: "flex",
    width: "12rem",
    flexDirection: "column",
    margin: "0",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
  }),
  item: css({
    display: "flex",
    height: "2rem",
    alignItems: "center",
    gap: "0.5rem",
    paddingBlock: "0",
    paddingInlineStart: "0.625rem",
    paddingInlineEnd: "0.5rem",
    // The box's corner less its padding: concentric with it.
    borderRadius: "0.625rem",
    // The item the keyboard is on.
    backgroundColor: { "[data-highlighted]": theme.raised },
    color: { "[data-disabled]": theme.quiet },
    fontWeight: { "[data-selected]": "500" },
    pointerEvents: { "[data-disabled]": "none" },
    cursor: "default",
    userSelect: "none",
    // The row takes focus: its ring stays inside it, clear of its neighbours.
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
  }),
  // The check, at the row's end.
  indicator: css({ display: "flex", marginInlineStart: "auto" }),
}
