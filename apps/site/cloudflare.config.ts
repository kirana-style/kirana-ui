import { defineConfig } from "cf/config"

// The site, which the `ui` Worker serves. Built by `vp build` (the Cloudflare plugin writes the
// Worker and its static assets to `.cloudflare/output`, where the previews, the registry and the
// templates are written after it) and deployed with `cf deploy --prebuilt` by
// .github/workflows/site.yml. Until the custom domain is added it is served at
// https://ui.kirana-style.workers.dev.
export default defineConfig({
  worker: {
    name: "ui",
    compatibilityDate: "2026-10-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    observability: {
      enabled: true,
    },
    // The custom domain, once the site should answer at ui.kirana.style (the kirana.style zone is
    // on this Cloudflare account already). With a domain, the workers.dev address goes off, and the
    // pull requests' preview URLs with it, unless `workersDev: true` keeps them.
    // domains: ["ui.kirana.style"],
  },
})
