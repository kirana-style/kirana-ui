/**
 * The repository is public; the plan it is built from is not. A code from the plan's trackers and
 * feedback logs means nothing to a reader, so no tracked file carries one: a comment says in plain
 * words what a library or tool does and why the code is as it is.
 */
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

import { expect, it } from "vite-plus/test"

const ROOT = new URL("..", import.meta.url).pathname

/**
 * The feedback logs' codes (a prefix, a hyphen, three digits), the decisions', the command line's,
 * the experiments' and the agent track's items, and the phases, bare or with an item's number.
 * None is written out here, since this file is tracked too.
 */
const CODE = new RegExp(
  [
    String.raw`\b(KF|LF|PF|UF|MC)-\d{3}\b`,
    String.raw`\bU-\d{3}\b`,
    String.raw`\b(CLI|X|AG)-\d{1,2}\b`,
    String.raw`\bP\d{1,2}(-\d{2}[a-z]?)?\b`,
  ].join("|")
)

/** Files that are not ours to word: the lockfile, and what a tool or package writes. */
const SKIPPED = [
  /^bun\.lock$/,
  /^skills\/kirana-ui-primitives\//,
  /\.(png|jpe?g|webp|ico|woff2?|tgz)$/,
]

it("no tracked file names a code from the private plan", () => {
  const files = execFileSync("git", ["ls-files", "-z"], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })
    .split("\0")
    .filter(
      (file) => file !== "" && !SKIPPED.some((pattern) => pattern.test(file))
    )
  const found: string[] = []
  for (const file of files) {
    let text: string
    try {
      text = readFileSync(`${ROOT}${file}`, "utf8")
    } catch {
      continue
    }
    text.split("\n").forEach((line, index) => {
      const match = CODE.exec(line)
      if (match) found.push(`${file}:${index + 1}: ${match[0]}`)
    })
  }
  expect(found).toEqual([])
})
