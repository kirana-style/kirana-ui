/**
 * The browser tests' configuration, shared by the preview apps that have them (`test/*.test.*`):
 * Vitest in a real browser through Vite+'s Playwright provider, with the app's own plugins, so the
 * registry's components compile with Kirana as in the app. `vp run browser` runs them.
 *
 * The engines are `BROWSERS` (`chromium,firefox,webkit`, default `chromium`): CI runs each in a job
 * of its own. Chromium runs without the GPU: headless, it can stop drawing frames, and an animation
 * then never ends. Firefox keeps to one import map per page (`FIREFOX_PREFS`).
 */

/**
 * Firefox with one import map per page, its default. Vitest's Playwright provider turns on
 * `dom.multiple_import_maps.enabled`, and its orchestrator page then appends an import map as it
 * connects, to learn whether late import maps work (`supportsLateImportMaps`). With the pref on,
 * Firefox answers that import map by clearing the graph of every module preload the page still
 * holds, here the orchestrator's `<link rel="modulepreload">` of a module its own script imports.
 * When that module is linked by then, Firefox stops its content process on a release assertion
 * (`MOZ_RELEASE_ASSERT(!ModuleIsLinked(module))` in `JS::ResetPreloadedModule`): Vitest reports a
 * crashed page, "out of memory", with memory to spare. Whether it is linked first is a race, so
 * the crash comes now and then, more on CI's runners. With the pref off, Firefox never clears a
 * preloaded graph, and Vitest finds late import maps unsupported, which only changes how it would
 * mock modules: no test here mocks one. These prefs come after Vitest's, so this one wins.
 */
const FIREFOX_PREFS = {
  "dom.multiple_import_maps.enabled": false,
}

/** The engines `BROWSERS` names. */
export function browsers() {
  return (process.env.BROWSERS ?? "chromium").split(",").filter(Boolean)
}

/**
 * The `test` block of a preview app's config. `playwright` is the app's own import of
 * `vite-plus/test/browser-playwright`, so the provider resolves from the app.
 */
export function browserTest(
  playwright,
  { name, include = ["test/**/*.test.{ts,tsx}"], setupFiles = [] }
) {
  return {
    name,
    include,
    setupFiles,
    // A page with forty triggers presses and waits on each: well past Vitest's 15 s.
    testTimeout: 60_000,
    // One page per file, and nothing left between tests: each test mounts and unmounts its own.
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      // A desktop page, as the preview pages are compared at; Vitest's own frame is a phone's.
      viewport: { width: 1280, height: 900 },
      provider: playwright(),
      instances: browsers().map((browser) =>
        browser === "chromium"
          ? {
              browser,
              provider: playwright({
                launchOptions: {
                  args: ["--disable-gpu", "--disable-software-rasterizer"],
                },
              }),
            }
          : browser === "firefox"
            ? {
                browser,
                provider: playwright({
                  launchOptions: { firefoxUserPrefs: FIREFOX_PREFS },
                }),
              }
            : { browser }
      ),
    },
  }
}

/**
 * What the browser tests' dependency scan starts from: every file a test may load. An item's
 * libraries are imported lazily, so a scan from the tests alone finds them late, re-bundles
 * mid-run, and the late copy reads another React (or Svelte) than the page's: every hook fails.
 * Only under Vitest: the app's dev server keeps scanning from its page.
 */
export function browserDeps(entries) {
  // `force`: scanned again at every start, not taken from the last run's cache, which knows
  // nothing of an import added since and would bundle it mid-run.
  return process.env.VITEST ? { entries, force: true } : {}
}

/**
 * Under Vitest, `@/components/…` resolved to `stub`: the code block demos hold a project's code as
 * text, and the dependency scan reads its imports as if they were the demo's own. Nothing loads
 * them; the stub only answers the scan.
 */
export function browserAliases(stub) {
  return process.env.VITEST
    ? [{ find: /^@\/components\/.*$/, replacement: stub }]
    : []
}
