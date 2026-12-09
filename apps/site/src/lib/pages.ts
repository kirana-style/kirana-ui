import { createPages } from "@workspace/docs-core/pages.ts"

import { PAGES } from "@/generated/content.gen"

/** Page lookup from the manifest; a page's document loads with `lib/documents.ts`. */
export const { defaultVariant, findPage, pageHref, neighbours } = createPages({
  pages: PAGES,
})
