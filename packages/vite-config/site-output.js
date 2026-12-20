// @ts-check
// Node's types: nothing else this module imports brings them, and a check of it alone needs them.
/// <reference types="node" />
/**
 * Where the `ui` Worker's build is, for every script, task and config that reads or writes it: the
 * Build Output the Cloudflare Vite plugin writes for `apps/site`, which `cf deploy --prebuilt`
 * uploads as it is. The site's build empties it first; the previews, the registry's JSON and the
 * templates are then written into its static files. The workflows name the same folder in their
 * `env`. And where the `ui-shadcn` Worker's files are, shadcn/ui's export of the registry.
 */
import { fileURLToPath } from "node:url"

/** The Build Output, from the repository's root. */
export const SITE_OUTPUT = "apps/site/.cloudflare/output"

/** The Worker's static files, from the repository's root: what it serves at `/`. */
export const SITE_STATIC = `${SITE_OUTPUT}/v1/workers/default/assets`

/** The Worker's static files as an absolute path, ending in a slash. */
export const siteStatic = fileURLToPath(
  new URL(`../../${SITE_STATIC}/`, import.meta.url)
)

/** The Worker's own code, its modules beside `index.js`, as an absolute path ending in a slash. */
export const siteWorker = fileURLToPath(
  new URL(`../../${SITE_OUTPUT}/v1/workers/default/bundle/`, import.meta.url)
)

/**
 * The `ui-shadcn` Worker's static files, from the repository's root (`apps/shadcn-export`):
 * shadcn/ui's export of the registry, which the builder writes into `r/shadcn/` and that Worker
 * serves at the site's `/r/shadcn/`.
 */
export const SHADCN_STATIC = "apps/shadcn-export/public"

/** The `ui-shadcn` Worker's static files as an absolute path, ending in a slash. */
export const shadcnStatic = fileURLToPath(
  new URL(`../../${SHADCN_STATIC}/`, import.meta.url)
)
