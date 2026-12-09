/**
 * The site's display type, for its own headlines (the home page's and the project pages'): Geist
 * at a medium weight, tight, in the same fluid roles as kirana.style, with a headline's second
 * thought in grey. The components and the docs keep the design's own fonts.
 */
export const SERIF = '"Geist Variable", ui-sans-serif, system-ui, sans-serif'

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
