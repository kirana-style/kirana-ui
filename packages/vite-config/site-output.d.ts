/** The Build Output the Cloudflare Vite plugin writes for `apps/site`, from the repository's root. */
export const SITE_OUTPUT: string

/** The `ui` Worker's static files, from the repository's root: what it serves at `/`. */
export const SITE_STATIC: string

/** The `ui` Worker's static files as an absolute path, ending in a slash. */
export const siteStatic: string

/** The `ui` Worker's own code, its modules beside `index.js`, as an absolute path ending in a slash. */
export const siteWorker: string

/** The `ui-shadcn` Worker's static files, shadcn/ui's export of the registry, from the repository's root. */
export const SHADCN_STATIC: string

/** The `ui-shadcn` Worker's static files as an absolute path, ending in a slash. */
export const shadcnStatic: string
