/**
 * The `ui` Worker's build is named once for the code (`packages/vite-config/site-output.js`): the
 * previews build into it, and the registry, the templates and the budgets read it. A workflow
 * cannot import it, so each one that reaches the build names the same folder in its `env`, and no
 * tracked file names the folder the Cloudflare plugin wrote before its Build Output.
 */
import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { expect, it } from "vite-plus/test"

import {
  SITE_OUTPUT,
  SITE_STATIC,
} from "../packages/vite-config/site-output.js"

const ROOT = join(import.meta.dirname, "..")
const WORKFLOWS = join(ROOT, ".github", "workflows")

it("names the folder the Cloudflare plugin writes the Worker's static files to", () => {
  expect(SITE_STATIC).toBe(`${SITE_OUTPUT}/v1/workers/default/assets`)
})

it("every workflow that reaches the build names the same folder", () => {
  for (const workflow of ["ci.yml", "install-matrix.yml"]) {
    const text = readFileSync(join(WORKFLOWS, workflow), "utf8")
    expect(text, workflow).toContain(`SITE_STATIC: ${SITE_STATIC}\n`)
  }
})

it("no tracked file reads the site's build from where it no longer is", () => {
  // `git grep` exits 1 when no file matches. This file names the old folder to look for it.
  const found = spawnSync(
    "git",
    [
      "grep",
      "-l",
      "-e",
      "apps/site/dist",
      "-e",
      "dist/client/r",
      "--",
      ".",
      ":(exclude)scripts/site-output.test.ts",
    ],
    { cwd: ROOT, encoding: "utf8" }
  )
  expect(found.stdout.split("\n").filter(Boolean)).toEqual([])
})
