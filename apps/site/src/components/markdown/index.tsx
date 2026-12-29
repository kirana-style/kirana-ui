/**
 * A page's Markdown on this site: the parts installed from the Kirana Docs registry in the site's
 * design, plus the pages' own embeds (the chat runtime, the primitives' demos and pictures, a
 * component's conditional styles).
 */
import { Suspense, lazy } from "react"
import type { ComponentProps } from "react"
import { DocsDocument } from "@kirana-docs/react/document"
import type { Directives } from "@kirana-docs/react/document"
import { css } from "@kirana-style/core"

import { CopyPrompt } from "@/components/copy-prompt"
import { codeComponents } from "@/components/docs/code-block"
import { ComponentCode } from "@/components/docs/component-code"
import { ComponentsList } from "@/components/docs/components-list"
import { demoSourceDirectives } from "@/components/docs/demo-source"
import { figureDirectives } from "@/components/docs/figure"
import { tabsComponents } from "@/components/docs/markdown-tabs"
import { propsDirectives } from "@/components/docs/props-table"
import {
  ProseLook,
  proseComponents,
  proseDirectives,
} from "@/components/docs/prose"
import type { ProseLookProps } from "@/components/docs/prose"
import { sectionCardsDirectives } from "@/components/docs/section-cards"
import { accent, tint } from "@/design/accent"
import { switchLook } from "@/design/kit/switch"

import { SiteAnatomy } from "./anatomy"
import { SiteCallout } from "./callout"
import { SiteInstallation } from "./installation"
import { SitePreview } from "./preview"
import { PrimitiveDemo } from "./primitive-demo"
import { MarkdownRuntime } from "./runtime"
import { StyleConditions } from "./style-conditions"
import { SiteInstallTabs } from "./install-tabs"
import { SiteTabs } from "./tabs"
import { SiteVariants } from "./variants"

// Each is on one page: the others do not load it.
const Matrix = lazy(() =>
  import("./matrix").then((module) => ({ default: module.SiteMatrix }))
)
const Forms = lazy(() =>
  import("@/components/forms-cards").then((module) => ({
    default: module.FormsCards,
  }))
)

const styles = {
  // A step's number and a link under the pointer take the accent of the tab the page is in.
  number: css({ backgroundColor: tint(14), color: accent.base }),
  link: css({
    color: { ":hover": accent.base },
    textDecorationColor: { ":hover": accent.base },
    transitionProperty: "color, text-decoration-color",
  }),
}

const LOOK: ProseLookProps = {
  numberSx: styles.number,
  linkSx: styles.link,
  Callout: SiteCallout,
}

const components = { ...proseComponents, ...tabsComponents, ...codeComponents }

const directives: Directives = {
  ...proseDirectives,
  ...demoSourceDirectives,
  ...figureDirectives,
  ...propsDirectives,
  ...sectionCardsDirectives,
  install: SiteInstallTabs,
  tabs: SiteTabs,
  installation: SiteInstallation,
  preview: SitePreview,
  frameworks: SiteVariants,
  runtime: MarkdownRuntime,
  anatomy: SiteAnatomy,
  "components-matrix": (props: ComponentProps<typeof Matrix>) => (
    <Suspense>
      <Matrix {...props} />
    </Suspense>
  ),
  // Wherever the list stands, it is the components'.
  "components-list": (props: { variant?: string }) => (
    <ComponentsList section="components" {...props} />
  ),
  "component-code": (props: ComponentProps<typeof ComponentCode>) => (
    <ComponentCode {...props} listSx={switchLook.list} tabSx={switchLook.tab} />
  ),
  "primitive-demo": PrimitiveDemo,
  "style-conditions": StyleConditions,
  "copy-prompt": () => <CopyPrompt />,
  "forms-cards": () => (
    <Suspense>
      <Forms />
    </Suspense>
  ),
}

/** A page's parsed Markdown, drawn; `page` is the page it is of, whose description goes under its title. */
export function SiteDocument(
  props: Pick<ComponentProps<typeof DocsDocument>, "document" | "page">
) {
  return (
    <ProseLook value={LOOK}>
      <DocsDocument
        {...props}
        components={components}
        directives={directives}
      />
    </ProseLook>
  )
}
