import { Outlet, createFileRoute, useRouterState } from "@tanstack/react-router"

import { Customizer } from "@/components/customizer"
import { Brand, HeaderActions } from "@/components/site-header"
import { SiteDocsProvider } from "@/components/docs-config"
import { NAV, PAGES } from "@/generated/content.gen"
import { sharedPath } from "@/lib/variants"
import docsCss from "@/styles/docs.css?url"
import { DocsLayout } from "@workspace/docs-ui/docs-layout.tsx"
import { ThemeMenu } from "@workspace/docs-ui/theme-menu.tsx"

/**
 * The documentation chrome, for `/docs` and everything under it: docs-ui's frame with the site's
 * brand, then the colour mode, GitHub,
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
      <DocsLayout
        current={current}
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
      {/* The primitives' pages draw no design of the registry's: nothing there to customize. */}
      {/^\/docs\/(primitives|ai)(\/|$)/.test(current) ? null : <Customizer />}
    </SiteDocsProvider>
  )
}
