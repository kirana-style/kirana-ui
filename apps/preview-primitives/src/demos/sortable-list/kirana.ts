import { css, relation } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

/** The list, whose items read whether one of them is being dragged. */
const tasks = relation("tasks")

export default {
  list: css(tasks.anchor, {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    width: "14rem",
    color: theme.ink,
  }),
  item: css({
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    paddingBlock: "0.25rem",
    paddingInlineStart: "0.25rem",
    paddingInlineEnd: "0.75rem",
    borderWidth: "1px",
    borderStyle: "solid",
    // Picked up, by the pointer or the keys: drawn over the others.
    borderColor: { base: theme.line, "[data-dragging]": theme.quiet },
    borderRadius: "0.5rem",
    backgroundColor: { base: theme.surface, "[data-dragging]": theme.raised },
    zIndex: { "[data-dragging]": "1" },
    userSelect: "none",
    // While a task is dragged, each one is drawn where the list says, nothing in the page moving.
    translate:
      "var(--sortable-list-item-offset-x, 0) var(--sortable-list-item-offset-y, 0)",
    // The others glide to make room; the dragged one follows the pointer, and a drop does not glide.
    transitionProperty: {
      base: "none",
      [tasks.parent("[data-dragging]")]: {
        ":not([data-dragging])": "translate",
      },
    },
    transitionDuration: "150ms",
    transitionTimingFunction: "ease",
  }),
  handle: css({
    display: "flex",
    width: "1.5rem",
    height: "2rem",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    margin: "0",
    padding: "0",
    borderWidth: "0",
    borderStyle: "solid",
    borderRadius: "0.375rem",
    backgroundColor: { base: "transparent", ":hover": theme.raised },
    color: {
      base: theme.quiet,
      ":hover": theme.ink,
      "[data-dragging]": theme.ink,
    },
    fontFamily: "inherit",
    fontSize: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    cursor: { base: "grab", "[data-dragging]": "grabbing" },
    // A finger on the handle drags the task; on the rest of it, it scrolls the page.
    touchAction: "none",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "0",
  }),
  // What a screen reader is told at each step: out of sight, but in the page.
  status: css({
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: "0",
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    borderWidth: "0",
  }),
}
