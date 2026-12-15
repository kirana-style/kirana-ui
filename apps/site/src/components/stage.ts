/**
 * The stage `/create` and `/typeset` share: the page is the window's height under the header, with
 * the controls beside a field, and the preview is a framed page on a pane inset in that field.
 */
import { css } from "@kirana-style/core"

import { RIM, corner } from "@workspace/docs-ui/kit/bloom.ts"
import { breakpoint, space } from "@workspace/registry/core/scales"
import { theme } from "@workspace/registry/core/tokens"

/** How far the pane stands in from the field's edge. */
const INSET = { phone: "0.625rem", wide: "1.5rem" } as const

export const stage = {
  // `flex-col gap-(--gap) p-(--gap) md:flex-row-reverse`, the window's height under the header
  // and its rule.
  page: css({
    display: "flex",
    flexDirection: { base: "column", [breakpoint.md]: "row-reverse" },
    gap: { base: space[4], [breakpoint.md]: space[6] },
    padding: { base: space[4], [breakpoint.md]: space[6] },
    height: { [breakpoint.md]: `calc(100dvh - ${space[16]} - 1px)` },
  }),
  field: css({
    position: "relative",
    flex: "1 1 0%",
    minWidth: 0,
    minHeight: "32rem",
    overflow: "hidden",
    borderRadius: corner(1.5),
  }),
  // A frame has a size of its own (300 by 150), which `inset` does not stretch as it does a box's:
  // its width and height are the field's, less the inset on both sides.
  frame: css({
    position: "absolute",
    insetBlockStart: { base: INSET.phone, [breakpoint.md]: INSET.wide },
    insetInlineStart: { base: INSET.phone, [breakpoint.md]: INSET.wide },
    display: "block",
    width: {
      base: `calc(100% - 2 * ${INSET.phone})`,
      [breakpoint.md]: `calc(100% - 2 * ${INSET.wide})`,
    },
    height: {
      base: `calc(100% - 2 * ${INSET.phone})`,
      [breakpoint.md]: `calc(100% - 2 * ${INSET.wide})`,
    },
    borderWidth: 0,
    borderRadius: corner(0.875),
    backgroundColor: theme.background,
    boxShadow: RIM,
  }),
}
