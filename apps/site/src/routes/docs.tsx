import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router"

import { Customizer } from "@/components/customizer"
import { Brand, HeaderActions } from "@/components/site-header"
import { DocsLayout } from "@/components/docs/layout"
import { SiteDocsProvider } from "@/components/docs-config"
import {
  FRAME_LOOK,
  SEARCH_LOOK,
  switcherMark,
  tabMark,
  useDocsFrame,
} from "@/components/docs-frame"
import { FrameworkMenu } from "@/components/frameworks"
import { NAV, PAGES } from "@/generated/content.gen"
import { sharedPath } from "@/lib/variants"
import docsCss from "@/styles/docs.css?url"
import { ThemeMenu } from "@workspace/docs-ui/theme-menu.tsx"

/**
 * The documentation chrome, for `/docs` and everything under it: the frame installed from
 * the Kirana Docs registry with the site's brand, then the colour mode, GitHub,
 * the heart and Create, as the Kirana site's docs keep their
 * bar to the brand and its actions; the site's menus are on its other pages, the docs' own sections
 * are the tab row. A layout route rather than a wrapper inside the page,
 * so the sidebar keeps its scroll position and open sections between pages.
 */
export const Route = createFileRoute("/docs")({
  head: () => ({ links: [{ rel: "stylesheet", href: docsCss }] }),
  component: Docs,
})

const DOCS = { nav: NAV, pages: PAGES }

function Docs() {
  const path = useRouterState({ select: (state) => state.location.pathname })
  // A variant's page is its component's in the sidebar, which lists each component once.
  const current = sharedPath(path.replace(/\/+$/, "") || "/docs")
  return (
    <SiteDocsProvider manifest={DOCS}>
      <Frame current={current} />
      {/* The primitives' pages draw no design of the registry's: nothing there to customize. */}
      {/^\/docs\/(primitives|ai)(\/|$)/.test(current) ? null : <Customizer />}
    </SiteDocsProvider>
  )
}

/** The tabs with the reader's framework over their pages, where the pages differ by it. */
const BY_FRAMEWORK = new Set(["components", "ai-elements"])

/** Inside the provider, where the tab a page is in can be read. */
function Frame({ current }: { current: string }) {
  const { tabs, badge, tab, labelSx, markSx } = useDocsFrame(current)
  return (
    <DocsLayout
      {...FRAME_LOOK}
      current={current}
      tabs={tabs}
      badge={badge}
      tabMark={tabMark}
      switcherMark={switcherMark}
      labelSx={labelSx}
      markSx={markSx}
      searchDialogSx={SEARCH_LOOK.dialogSx}
      searchHeadingSx={SEARCH_LOOK.headingSx}
      sidebarHeader={
        tab && BY_FRAMEWORK.has(tab.id) ? <FrameworkMenu /> : undefined
      }
      logo={<Brand />}
      actions={
        <>
          <ThemeMenu />
          <HeaderActions />
        </>
      }
    >
      <Outlet />
    </DocsLayout>
  )
}
