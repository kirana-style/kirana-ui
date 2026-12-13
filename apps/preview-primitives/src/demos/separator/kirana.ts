import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  frame: css({ width: "16rem" }),
  title: css({ margin: "0", color: theme.ink, fontWeight: "500" }),
  text: css({ margin: "0", color: theme.quiet }),
  // The figures: each keeps its width as it changes.
  row: css({
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    color: theme.ink,
    fontWeight: "500",
    fontVariantNumeric: "tabular-nums",
  }),
  // A hairline across, with room above and below; between things side by side, a short one.
  separator: css({
    width: { base: "100%", '[data-orientation="vertical"]': "1px" },
    height: { base: "1px", '[data-orientation="vertical"]': "1rem" },
    flexShrink: "0",
    marginBlock: { base: "1rem", '[data-orientation="vertical"]': "0" },
    backgroundColor: theme.line,
  }),
}
