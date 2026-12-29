import { useEffect } from "react"
import { createFileRoute, notFound, redirect } from "@tanstack/react-router"
import { Markdown } from "@tanstack/markdown/react"

import { pageHeadings, updatedDay } from "@kirana-docs/core/pages"
import {
  chooseCombination,
  rememberCombination,
} from "@workspace/docs-ui/combination.ts"
import { PageContext } from "@workspace/docs-ui/page-context.ts"

import { DocsPage } from "@/components/docs/page"
import {
  ASSISTANTS,
  pagerTile,
  useDocsFrame,
  widthToggleSx,
} from "@/components/docs-frame"
import { markdownComponents } from "@/components/markdown"
import { UPDATED } from "@/generated/updated.gen"
import { readerCombination } from "@/lib/reader-combination"
import { neighbours } from "@/lib/pages"
import type * as PageLookups from "@/lib/pages"
import { docsCard, pageHead } from "@/lib/page-head"

/**
 * A docs page, from the content the generator parsed (`content/docs`). A component is a page per
 * framework and base (`lib/variants.ts`); the URL its variants share redirects to the reader's
 * framework and base when the component has it (`readerCombination`), else to the default one,
 * React's Kirana Primitives, as shadcn/ui's `/docs/components/<name>` does to its default page.
 * Temporarily: where it leads depends on the reader.
 */
type Pages = typeof PageLookups

/**
 * The manifest's lookups, imported when the loader or the server's handler runs: imported at the
 * top, the manifest would be in the chunk every page of the site loads, the docs' or not.
 */
const loadPages = (): Promise<Pages> => import("@/lib/pages")

/** Where a shared URL leads: the variant the reader chose (`vue/ark`) when there is one, else the default. */
function variantFor(
  { findPage, defaultVariant }: Pages,
  href: string,
  chosen: string | undefined
) {
  const own = chosen
    ? findPage(href.replace(/\/([^/]+)$/, `/${chosen}/$1`))
    : undefined
  return own?.variant?.of === href ? own : defaultVariant(href)
}

export const Route = createFileRoute("/docs/$")({
  server: {
    handlers: {
      // A shared URL loaded as a document is redirected here, before anything renders. The crawl
      // leaves these URLs to the server (`dynamic` in `vite.config.ts`): a file written for one was
      // the default variant's page served at the shared URL, which the client then moved to the
      // reader's variant after hydrating from the wrong location (React's error #418).
      GET: async ({ request, params, next }) => {
        const pages = await loadPages()
        const href = pages.pageHref(params._splat)
        if (pages.findPage(href)) return next()
        const variant = variantFor(pages, href, readerCombination())
        if (!variant) return next()
        const url = new URL(request.url)
        return new Response(null, {
          status: 302,
          headers: { location: `${variant.href}${url.search}` },
        })
      },
    },
  },
  loader: async ({ params }) => {
    const pages = await loadPages()
    const href = pages.pageHref(params._splat)
    const meta = pages.findPage(href)
    if (!meta) {
      // Followed in the app (a link's navigation); a document's request was redirected above.
      const variant = variantFor(pages, href, readerCombination())
      if (variant) throw redirect({ href: variant.href, statusCode: 302 })
      throw notFound()
    }
    // Imported here, not at the top: its map of every page's document stays out of the first chunk.
    const { loadDocument } = await import("@/lib/documents")
    return { meta, document: await loadDocument(href) }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const { meta } = loaderData
    // A variant's title and description name its framework, as a search for one would.
    const variant = meta.variant
    return pageHead({
      title: variant
        ? `${meta.title} for ${variant.name} · Kirana UI`
        : `${meta.title} · Kirana UI`,
      description: variant
        ? `${meta.description.replace(/\.$/, "")}, for ${variant.name}.`
        : meta.description,
      path: meta.href,
      card: docsCard(meta.href),
    })
  },
  component: Page,
})

function Page() {
  const { meta, document } = Route.useLoaderData()
  const { previous, next } = neighbours(meta.href)
  // Arriving on a variant is choosing it: the rest of the site follows.
  const variant = meta.variant?.id
  useEffect(() => {
    if (variant) chooseCombination(variant)
    else rememberCombination()
  }, [variant])

  const frame = useDocsFrame(meta.href)

  return (
    <DocsPage
      page={meta}
      headings={pageHeadings(document)}
      previous={previous}
      next={next}
      updated={updatedDay(UPDATED, meta)}
      tabs={frame.tabs}
      lead={<span sx={frame.crumbSx} aria-hidden="true" />}
      assistants={ASSISTANTS}
      pagerTile={pagerTile}
      pagerTileSx={frame.pagerTileSx}
      tocMarkSx={frame.tocMarkSx}
      widthToggleSx={widthToggleSx}
    >
      <PageContext value={meta}>
        <Markdown components={markdownComponents}>{document}</Markdown>
      </PageContext>
    </DocsPage>
  )
}
