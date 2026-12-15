import { defineConfig } from "cf/config"

// The site, which the `ui` Worker serves. Built by `vp build` (the Cloudflare plugin writes the
// Worker and its static assets to `.cloudflare/output`, where the previews, the registry and the
// templates are written after it) and deployed with `cf deploy --prebuilt` by
// .github/workflows/site.yml. It answers at https://ui.kirana.style.
export default defineConfig({
  worker: {
    name: "ui",
    compatibilityDate: "2026-10-01",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    observability: {
      enabled: true,
    },
    // The deploy makes the domain's DNS record and its certificate.
    domains: ["ui.kirana.style"],
    // The workers.dev address stays: the pull requests' previews are versions under it, and a
    // project whose `kirana.config.ts` names it as its registry goes on installing from it. Search
    // engines are kept off it (`public/_headers`).
    workersDev: true,
  },
})
