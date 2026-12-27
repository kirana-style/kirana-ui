/**
 * What `<html>` takes in a project that installs the design system: the colour scheme (every colour
 * is a `light-dark()` pair), the page's background, text colour and font, as shadcn/ui's base layer
 * sets them, the anchor the components' axis reads resolve against (`axes.ts`), and the project's
 * own theme (`lib/brand.ts`). `kirana-style ui init` puts it on `<html>`.
 *
 * The design's values are the tokens' (`tokens.ts`), declared in Kirana's tokens layer, so the
 * project's theme outranks them on `<html>` itself, and the whole page reads it, the popups drawn
 * at its end too. `<body>` takes the text's size from the type scale.
 */
import { css, select } from "@kirana-style/core"

import { axes } from "./axes"
import { brand } from "./brand"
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
  // The page's own text, and a component's that sets no size, on the type scale: the browser's
  // 16px at the default scale. Never on `<html>`, where it would change `rem` and every length.
  [select.child("body")]: { fontSize: fontSize.base },
})

export const htmlStyles = [html, axes.anchor, brand]
