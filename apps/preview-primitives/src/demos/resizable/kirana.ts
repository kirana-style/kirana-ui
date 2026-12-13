import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  group: css({
    display: "flex",
    width: "20rem",
    height: "8rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
  }),
  // Its share of the group is the component's to write.
  panel: css({
    display: "flex",
    minWidth: "0",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    color: theme.quiet,
  }),
  // Wide enough to take hold of: a hairline, and a grip on it in the handle's colour.
  handle: css({
    position: "relative",
    display: "flex",
    width: "0.75rem",
    flexShrink: "0",
    alignItems: "center",
    justifyContent: "center",
    color: {
      base: theme.quiet,
      ":hover": theme.ink,
      "[data-dragging]": theme.ink,
    },
    cursor: "col-resize",
    touchAction: "none",
    transitionProperty: "color",
    transitionDuration: "150ms",
    transitionTimingFunction: "cubic-bezier(0, 0, 0.2, 1)",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
    "::before": {
      content: '""',
      position: "absolute",
      top: "0",
      bottom: "0",
      left: "calc(50% - 0.5px)",
      width: "1px",
      backgroundColor: theme.line,
    },
    "::after": {
      content: '""',
      width: "0.25rem",
      height: "1.5rem",
      borderRadius: "9999px",
      backgroundColor: "currentColor",
    },
  }),
}
