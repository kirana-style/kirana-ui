/**
 * The browser jobs CI runs (`scripts/ci-changes.sh`'s matrix) against the test files there are:
 * every test file of every preview app runs in every engine, once. A framework whose longest runs
 * are split by base would otherwise leave out, without a word, each file no job names.
 */
import { execFileSync } from "node:child_process"
import { readdirSync } from "node:fs"
import { join } from "node:path"

import { expect, it } from "vite-plus/test"

const ROOT = new URL("..", import.meta.url).pathname
const ENGINES = ["chromium", "firefox", "webkit"]

type Job = { browser: string; framework: string; bases: string }

/** Every job, as a push to `main` asks for them. */
function jobs(): Job[] {
  const out = execFileSync("bash", [join(ROOT, "scripts/ci-changes.sh")], {
    encoding: "utf8",
    env: { ...process.env, GITHUB_EVENT_NAME: "push", GITHUB_OUTPUT: "" },
  })
  const line = out.split("\n").find((each) => each.startsWith("matrix: "))
  return JSON.parse(line?.slice("matrix: ".length) ?? "[]") as Job[]
}

/** Whether a job runs a file, as `ci.yml`'s browser step hands it to Vitest. */
function runs({ bases }: Job, file: string): boolean {
  if (bases === "") return true
  if (bases === "rest") return !file.startsWith("examples.")
  return bases.split("|").some((base) => file.includes(`examples.${base}.`))
}

const matrix = jobs()
const frameworks = readdirSync(join(ROOT, "apps"))
  .filter((app) => app.startsWith("preview-") && app !== "preview-primitives")
  .map((app) => app.slice("preview-".length))

it.each(frameworks)("every %s test runs once in every engine", (framework) => {
  const files = readdirSync(join(ROOT, `apps/preview-${framework}/test`), {
    recursive: true,
    encoding: "utf8",
  }).filter((file) => /\.test\.tsx?$/.test(file))
  expect(files).not.toEqual([])
  for (const browser of ENGINES) {
    const mine = matrix.filter(
      (job) => job.browser === browser && job.framework === framework
    )
    const wrong = files.filter(
      (file) => mine.filter((job) => runs(job, file)).length !== 1
    )
    expect(wrong, browser).toEqual([])
  }
})
