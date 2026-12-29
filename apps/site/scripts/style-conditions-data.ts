/**
 * A component's conditional properties on its pages (`style-conditions.ts` reads them from the
 * registry): the "Overriding styles" section the content task adds to each component's page, after
 * its API reference, as `<!-- ::style-conditions guide="…" parts="…" -->`, which the site draws as
 * a table per part under a paragraph on overriding, and the markdown twin as markdown tables. The
 * paragraph is the component's, not the page's text, so search does not find it on every page.
 * The section and the twin are written by `src/lib/style-conditions.ts`.
 */
import { spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"

import type { StyleConditions } from "../src/lib/style-conditions.ts"

export {
  plainStyleConditions,
  withStyleConditions,
} from "../src/lib/style-conditions.ts"

/** Every component's tables, read once, in a process of its own (`style-conditions.ts`). */
export function loadStyleConditions(): StyleConditions {
  // The content task runs on Bun, which the stand-in needs: the same program runs the script.
  const run = spawnSync(
    process.execPath,
    [fileURLToPath(new URL("./style-conditions.ts", import.meta.url))],
    {
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
      stdio: ["ignore", "pipe", "inherit"],
    }
  )
  if (run.status !== 0)
    throw new Error("scripts/style-conditions.ts failed: see the output above")
  return JSON.parse(run.stdout) as StyleConditions
}
