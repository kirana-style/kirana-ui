/**
 * The headers of what the Worker answers itself: the docs' redirects from a shared address to the
 * reader's framework, and the page for an address that is not there. What is a file is answered without the Worker, with the same headers from
 * `public/_headers`; `scripts/cache-headers.test.ts` holds the two together.
 */
import { SITE } from "@workspace/create/site.ts"

/** Every answer's, as `_headers` gives them to `/*`. */
export const RESPONSE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(self), geolocation=()",
  "Content-Security-Policy":
    "frame-ancestors 'self' https://kirana.style https://*.kirana.style https://*.kirana-style.workers.dev",
} as const

/**
 * The headers for an address: the same at each, and at any but the site's own (the workers.dev one,
 * a pull request's preview) a word to search engines that the page is not to be found there.
 */
export function headersFor(url: string): Record<string, string> {
  return new URL(url).host === new URL(SITE).host
    ? RESPONSE_HEADERS
    : { ...RESPONSE_HEADERS, "X-Robots-Tag": "noindex" }
}
