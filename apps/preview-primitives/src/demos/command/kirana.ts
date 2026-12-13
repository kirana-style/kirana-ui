import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A box that holds the input, the list and a line of status.
  root: css({
    width: "16rem",
    overflow: "hidden",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
    color: theme.ink,
  }),
  input: css({
    display: "block",
    width: "100%",
    height: "2.75rem",
    margin: "0",
    paddingBlock: "0",
    paddingInline: "0.875rem",
    borderWidth: "0 0 1px",
    borderStyle: "solid",
    borderColor: theme.line,
    // The root's corners, less its border: the focus ring follows them and is not cut.
    borderTopLeftRadius: "calc(0.875rem - 1px)",
    borderTopRightRadius: "calc(0.875rem - 1px)",
    borderBottomLeftRadius: "0",
    borderBottomRightRadius: "0",
    backgroundColor: "transparent",
    color: theme.ink,
    fontFamily: "inherit",
    fontSize: "inherit",
    lineHeight: "inherit",
    // Inside the edge: the root clips what is outside it.
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "-2px",
    "::placeholder": { color: theme.quiet, opacity: "1" },
  }),
  list: css({
    maxHeight: "16rem",
    overflowY: "auto",
    padding: "0.25rem",
    scrollbarWidth: "thin",
    scrollbarColor: `${theme.line} transparent`,
  }),
  heading: css({
    paddingBlockStart: "0.5rem",
    paddingBlockEnd: "0.25rem",
    paddingInline: "0.625rem",
    color: theme.quiet,
    fontSize: "0.8125rem",
    fontWeight: "500",
    lineHeight: "1.25rem",
  }),
  item: css({
    display: "flex",
    height: "2rem",
    alignItems: "center",
    gap: "0.5rem",
    paddingBlock: "0",
    paddingInlineStart: "0.625rem",
    paddingInlineEnd: "0.5rem",
    // The root's corner less the list's padding: concentric with it.
    borderRadius: "0.625rem",
    // The one Enter runs: the arrows move it, and so does the pointer.
    backgroundColor: { "[data-highlighted]": theme.raised },
    color: { "[data-disabled]": theme.quiet },
    pointerEvents: { "[data-disabled]": "none" },
    cursor: "default",
    userSelect: "none",
  }),
  // Across the whole list, through its padding.
  separator: css({
    height: "1px",
    marginBlock: "0.25rem",
    marginInline: "-0.25rem",
    backgroundColor: theme.line,
  }),
  // Shaped as a row, quiet.
  empty: css({
    display: "flex",
    height: "2rem",
    alignItems: "center",
    justifyContent: "center",
    color: theme.quiet,
  }),
  status: css({
    margin: "0",
    paddingBlock: "0.5rem",
    paddingInline: "0.875rem",
    borderWidth: "1px 0 0",
    borderStyle: "solid",
    borderColor: theme.line,
    color: theme.quiet,
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
  }),
}
