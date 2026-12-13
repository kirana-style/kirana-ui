import { css, relation } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** A node, whose row shows that it has the focus. */
const node = relation("node")

export default {
  // A panel of rows 0.25rem in, so their corner is 0.875rem less 0.25rem.
  root: css({
    width: "16rem",
    padding: "0.25rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
  }),
  // A node takes the focus; it holds its row and, for a folder, its files. Its row shows it.
  item: css(node.anchor, { outlineStyle: "none" }),
  row: css({
    display: "flex",
    height: "2rem",
    alignItems: "center",
    gap: "0.5rem",
    paddingBlock: "0",
    paddingInlineStart: "0.625rem",
    paddingInlineEnd: "0.5rem",
    borderRadius: "0.625rem",
    // Under the pointer, the node the keys are on, and the chosen one, which is set at 500.
    backgroundColor: {
      ":hover": theme.raised,
      "[data-highlighted]": theme.raised,
      "[data-selected]": theme.raised,
    },
    fontWeight: { "[data-selected]": "500" },
    cursor: "default",
    userSelect: "none",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", [node.parent(":focus-visible")]: "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
  }),
  // Turns to point down while its folder is open.
  indicator: css({
    display: "flex",
    color: theme.quiet,
    rotate: { "[data-open]": "90deg" },
    transitionProperty: "rotate",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
  file: css({ display: "block", flexShrink: "0", color: theme.quiet }),
  text: css({
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  }),
  // The files in a folder, set in under it so their icons stand under its name.
  group: css({
    overflow: "hidden",
    height: {
      base: "var(--tree-group-height)",
      "[data-starting-style]": "0",
      "[data-ending-style]": "0",
    },
    paddingInlineStart: "1.5rem",
    transitionProperty: "height",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
  }),
}
