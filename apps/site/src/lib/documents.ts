import type { MarkdownDocument } from "@tanstack/markdown"
import { createDocuments } from "@workspace/docs-core/pages.ts"

/**
 * Parsed documents, one module per page, loaded on demand. Only the docs route's loader imports
 * this module, by a dynamic import, so the glob's map (an entry per page) stays out of every
 * page's first chunk. Never eager: that would pull every page of the site into it.
 */
export const loadDocument = createDocuments({
  documents: import.meta.glob<{ default: MarkdownDocument }>(
    "../generated/pages/**/*.json"
  ),
  prefix: "../generated/pages/",
})
