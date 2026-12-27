/**
 * What `<html>` takes in a project that installs the design system: the colour scheme (every colour
 * is a `light-dark()` pair), the page's background, text colour and font, as shadcn/ui's base layer
 * sets them, the root tokens for every axis (`root.ts`) and the anchor the components' axis reads
 * resolve against (`axes.ts`). `kirana-style ui init` puts it on `<html>`.
 *
 * `<body>` draws the background, the text colour and the font again, from the tokens as they are
 * there, and the text's size from the type scale. A project's own theme goes on `<body>` (the
 * template's `lib/brand.ts`): the design's values are reassigned on `<html>` by rules that outrank
 * a theme on the same element, and a theme one element down overrides them for everything inside
 * it, popups included.
 */
import { css, select } from "@kirana-style/core"

import { axes } from "./axes"
import { root } from "./root"
import { font, fontSize, theme } from "./tokens"

const html = css({
  // The system's scheme unless the page chose one (`data-mode`, as the site's colour mode writes it).
  colorScheme: {
    base: "light dark",
    '[data-mode="light"]': "light",
    '[data-mode="dark"]': "dark",
  },
  backgroundColor: theme.background,
  color: theme.foreground,
  fontFamily: font.sans,
  [select.child("body")]: {
    backgroundColor: theme.background,
    color: theme.foreground,
    fontFamily: font.sans,
    // The page's own text, and a component's that sets no size, on the type scale: the browser's
    // 16px at the default scale. Never on `<html>`, where it would change `rem` and every length.
    fontSize: fontSize.base,
  },
})

export const htmlStyles = [html, root, axes.anchor]
