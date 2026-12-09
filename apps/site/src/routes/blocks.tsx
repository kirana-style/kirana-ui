import { createFileRoute, Link, Outlet } from "@tanstack/react-router"
import { css } from "@kirana-style/core"

import { BlocksCombination } from "@/components/blocks/block-viewer"
import { BlocksNav, LISTED_CATEGORIES } from "@/components/blocks/blocks-nav"
import { Customizer } from "@/components/customizer"
import { SiteDocsProvider } from "@/components/docs-config"
import { PrimaryCta, SecondaryCta } from "@/components/cta"
import { Accent, Page, PageHero } from "@/components/page/page"
import { BlocksArt } from "@/components/page/hero-art"
import { Rail } from "@/components/page/rail"
// The reset and fonts, with the code colours the viewers need for their code.
import docsCss from "@/styles/docs.css?url"
import { breakpoint, space } from "@workspace/registry/core/scales"
import { theme } from "@workspace/registry/core/tokens"
import { Button } from "@workspace/registry/bases/react-base/ui/button"

const DESCRIPTION =
  "Clean, modern building blocks, in every style and on every base. Install them into your project with kirana-style ui or shadcn/ui's CLI."

/**
 * `/blocks` and `/blocks/<category>`: Kirana's page hero in the rock garden (many stones, one
 * garden), then as upstream's: the categories in a row of
 * their own, then each block in its viewer (`components/blocks/`) on a soft ground. The design is
 * the site's, so the customizer at the bottom changes every block's frame at once.
 */
export const Route = createFileRoute("/blocks")({
  head: () => ({
    meta: [
      { title: "Blocks · Kirana UI" },
      { name: "description", content: DESCRIPTION },
    ],
    links: [{ rel: "stylesheet", href: docsCss }],
  }),
  component: Blocks,
})

const styles = {
  // `PageNav`: the categories, and a link to every block at the row's end.
  nav: css({
    display: "flex",
    alignItems: "center",
    gap: space[4],
    paddingInline: { base: space[2], [breakpoint.md]: space[4] },
    paddingBlock: space[2],
  }),
  // The row's rule runs across the page, as every section's does. It stays under the header while
  // the blocks scroll by, frosted as the header is, as the charts' row does (the blur on a layer of
  // its own, so the row does not hold its popups).
  band: css({
    position: "sticky",
    top: `calc(${space[16]} + 1px)`,
    zIndex: 30,
    isolation: "isolate",
    scrollMarginTop: `calc(${space[16]} + 1px)`,
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: theme.border,
    "::before": {
      content: "''",
      position: "absolute",
      inset: 0,
      zIndex: -1,
      backgroundColor: `color-mix(in oklab, ${theme.background} 72%, transparent)`,
      backdropFilter: "blur(14px) saturate(1.5)",
    },
  }),
  // The framework and base, then Browse all blocks, at the row's end, as the charts' picker.
  picker: css({
    display: "flex",
    flexShrink: 0,
    marginInlineStart: "auto",
    marginBlockEnd: { "*": null, base: 0 },
  }),
  all: css({
    display: { base: "none", [breakpoint.lg]: "inline-flex" },
    marginInlineStart: space[2],
  }),
  // `section-soft md:py-12`: the blocks on the muted ground, under the navigation.
  section: css({
    backgroundColor: `light-dark(color-mix(in oklab, ${theme.muted} 50%, ${theme.background}), ${theme.background})`,
    paddingBlock: { base: space[6], [breakpoint.md]: space[12] },
  }),
  list: css({
    display: "flex",
    flexDirection: "column",
    gap: { base: space[12], [breakpoint.md]: space[24] },
    paddingInline: { base: space[4], [breakpoint.md]: space[6] },
  }),
}

function Blocks() {
  const first = LISTED_CATEGORIES[0]
  return (
    <SiteDocsProvider>
      <Page scene="rock-garden">
        <PageHero
          label="Blocks"
          title={
            <>
              Building blocks <Accent>for the web.</Accent>
            </>
          }
          lede={DESCRIPTION}
          art={<BlocksArt />}
          actions={
            <>
              <PrimaryCta render={<a href="#blocks" />}>
                Browse blocks
              </PrimaryCta>
              <SecondaryCta
                render={<Link to="/docs/$" params={{ _splat: "components" }} />}
              >
                View components
              </SecondaryCta>
            </>
          }
        />
        <div id="blocks" sx={styles.band}>
          <Rail sx={styles.nav}>
            <BlocksNav />
            <BlocksCombination sx={styles.picker} />
            {first ? (
              <Button
                variant="secondary"
                size="sm"
                sx={styles.all}
                render={
                  <Link
                    to="/blocks/$category"
                    params={{ category: first.slug }}
                  />
                }
                nativeButton={false}
              >
                Browse all blocks
              </Button>
            ) : null}
          </Rail>
        </div>
        <section>
          <Rail sx={[styles.section, styles.list]}>
            <Outlet />
          </Rail>
        </section>
      </Page>
      <Customizer />
    </SiteDocsProvider>
  )
}
