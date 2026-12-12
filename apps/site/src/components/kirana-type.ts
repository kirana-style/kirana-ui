/**
 * The site's display type, for its own headlines (the home page's and the project pages'): Geist
 * at a medium weight, tight, in the same fluid roles as kirana.style, with a headline's second
 * thought in grey. Once the reader picks a font of their own in the customizer, the headlines are in
 * the design's heading font, as the components and the docs always are.
 */
import { font } from "@workspace/registry/core/tokens"
import { schemeMarker } from "@workspace/shell/scheme-marker"

/** Under any font but the default design's, or any heading font that is not the body's. */
const OWN_FONT = schemeMarker.within(
  ':is([data-font]:not([data-font="inter"]), [data-font-heading]:not([data-font-heading="inherit"]))'
)

export const SERIF = {
  base: '"Geist Variable", ui-sans-serif, system-ui, sans-serif',
  [OWN_FONT]: font.heading,
}

/** Each role's size, line height and tracking: the home headline, a page's, a chapter's. */
export const DISPLAY = {
  display1: {
    fontSize: "clamp(2.375rem, 1.4rem + 3.4vw, 4.25rem)",
    lineHeight: "1.04",
    letterSpacing: "-0.04em",
  },
  display2: {
    fontSize: "clamp(2.125rem, 1.45rem + 2.6vw, 3.5rem)",
    lineHeight: "1.06",
    letterSpacing: "-0.038em",
  },
  title: {
    fontSize: "clamp(1.625rem, 1.25rem + 1.5vw, 2.5rem)",
    lineHeight: "1.1",
    letterSpacing: "-0.032em",
  },
  lede: {
    fontSize: "clamp(1.0625rem, 1rem + 0.3vw, 1.25rem)",
    lineHeight: "1.6",
  },
} as const
