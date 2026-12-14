/**
 * The page every test mounts into, as the preview app's own page is (`src/main.ts`): the fonts,
 * Kirana's and the registry's stylesheets, the root's tokens on `<html>`, the page's body, and the
 * design's attributes, through which a style's own rules apply.
 */
import "@fontsource-variable/inter"
import "@fontsource-variable/geist"
import "@kirana-style/core/stylesheet.css"
import "@workspace/registry/styles/reset.css"
import "@workspace/registry/styles/typeset.css"
import { props } from "@kirana-style/core"
import { axes } from "@workspace/registry/core/axes"
import { followPageDesign } from "@workspace/registry/core/preview"
import { root } from "@workspace/registry/core/root"
import { page } from "@workspace/registry/styles/page.styles"

document.documentElement.className = props(root, axes.anchor, page.document)
  .className as string
document.body.className = props(page.body).className as string
followPageDesign()
