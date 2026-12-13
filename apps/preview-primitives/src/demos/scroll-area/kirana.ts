import { css } from "@kirana-style/core"

import { theme } from "../../tokens.ts"

export default {
  // A scroller's box. The library places the scrollbar against it.
  root: css({
    width: "16rem",
    height: "10rem",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.line,
    borderRadius: "0.875rem",
    backgroundColor: theme.surface,
  }),
  // The element that scrolls: the keyboard reaches it when there is more to see.
  viewport: css({
    height: "100%",
    borderRadius: "0.875rem",
    overscrollBehavior: "contain",
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    outlineOffset: "2px",
  }),
  content: css({ paddingBlock: "0.75rem", paddingInline: "1rem" }),
  title: css({
    margin: "0",
    paddingBottom: "0.25rem",
    color: theme.ink,
    fontWeight: "500",
  }),
  // A hairline between the notes, none under the last.
  text: css({
    margin: "0",
    paddingBlock: "0.5rem",
    paddingInline: "0",
    color: theme.quiet,
    borderBottomWidth: { ":not(:last-child)": "1px" },
    borderBottomStyle: { ":not(:last-child)": "solid" },
    borderBottomColor: { ":not(:last-child)": theme.line },
  }),
  // Its thickness is the design's, its place the library's. Its ends are held 0.375rem in, so the
  // thumb stays inside the box's rounded corners.
  scrollbar: css({
    display: "flex",
    width: "0.5rem",
    paddingBlock: "0.375rem",
    paddingInline: "0.125rem",
  }),
  // Its length and its place are the component's to write.
  thumb: css({
    flexGrow: "1",
    borderRadius: "9999px",
    backgroundColor: theme.line,
  }),
}
