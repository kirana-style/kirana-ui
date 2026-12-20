import { defineConfig, triggers } from "cf/config"

// The registry's export for shadcn/ui's CLI, served at https://ui.kirana.style/r/shadcn/ by a Worker
// of its own, `ui-shadcn`: files and no code, on a route of the site's address. A route wins over a
// custom domain on the same hostname, so these paths are this Worker's and every other path stays
// the `ui` Worker's. Its files count against this Worker's static files per version, not the
// site's. The builder writes them into `public/r/shadcn` (`shadcnStatic` in
// `@workspace/vite-config`), beside `public/_headers`, and .github/workflows/site.yml deploys
// `public` before the site.
export default defineConfig({
  worker: {
    name: "ui-shadcn",
    compatibilityDate: "2026-10-01",
    triggers: [
      triggers.fetch({
        pattern: "ui.kirana.style/r/shadcn/*",
        zone: "kirana.style",
      }),
    ],
    // At the site's address alone: the `ui` Worker's other addresses, a pull request's preview
    // among them, send `/r/shadcn/` there (`apps/site/public/_redirects`).
    workersDev: false,
    previewUrls: false,
  },
})
