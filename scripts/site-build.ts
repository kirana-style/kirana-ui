/**
 * The `ui` Worker's build, as the `build:site` and `clean:site` tasks run it.
 *
 *   bun scripts/site-build.ts clean   empties the Build Output (`SITE_OUTPUT`)
 *   bun scripts/site-build.ts build   `vp build` in `apps/site`, then `scripts/trim-worker.ts`
 *
 * `build` is one command so Vite+ caches it as one entry: commands joined with `&&` are cached
 * apart, and the trim's entry, whose key reads only the Worker's bundle, hit where the build had
 * missed, and put back the site of the build that saved it. A hit restores the files a build
 * wrote over whatever the folder holds, so `clean` runs before it, cached or not: the folder then
 * holds one build, never another's chunks beside it.
 */
import { spawnSync } from "node:child_process"
import { rmSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { SITE_OUTPUT } from "../packages/vite-config/site-output.js"

const root = fileURLToPath(new URL("../", import.meta.url))
const site = `${root}apps/site`

const run = ([command, ...args]: [string, ...string[]]) => {
  const { status } = spawnSync(command, args, { cwd: site, stdio: "inherit" })
  if (status !== 0) process.exit(status ?? 1)
}

const [step] = process.argv.slice(2)
if (step === "clean") {
  rmSync(`${root}${SITE_OUTPUT}`, { recursive: true, force: true })
} else if (step === "build") {
  run(["vp", "build"])
  run(["bun", `${root}scripts/trim-worker.ts`])
} else {
  console.error("Usage: bun scripts/site-build.ts clean | build")
  process.exit(1)
}
