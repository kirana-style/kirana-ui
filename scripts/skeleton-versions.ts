/**
 * The skeletons' package ranges (`packages/create/src/versions.ts`) moved to each package's newest
 * release within its major, and the majors they do not take printed, to be tried one at a time
 * (`bun scripts/install-smoke.ts <entry>`). Dependabot does not read that table.
 *
 *   bun scripts/skeleton-versions.ts          # writes the table
 *   bun scripts/skeleton-versions.ts --check  # prints what would move
 *
 * Only a caret's range moves: what is pinned otherwise, or comes from this repository (`own`), is
 * that way for the reason its line gives.
 */
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const TABLE = join(import.meta.dirname, "../packages/create/src/versions.ts")

type Release = readonly [number, number, number]
const release = (version: string): Release | undefined => {
  const found = /^(\d+)\.(\d+)\.(\d+)$/.exec(version)
  return found
    ? [Number(found[1]), Number(found[2]), Number(found[3])]
    : undefined
}
const newer = (a: Release, b: Release) =>
  a[0] - b[0] || a[1] - b[1] || a[2] - b[2]

/** The newest release a caret range takes, and the newest there is. */
async function newest(name: string, from: Release) {
  const response = await fetch(`https://registry.npmjs.org/${name}`, {
    headers: { accept: "application/vnd.npm.install-v1+json" },
  })
  if (!response.ok) throw new Error(`${name}: npm answered ${response.status}`)
  const { versions, "dist-tags": tags } = (await response.json()) as {
    versions: Record<string, unknown>
    "dist-tags": { latest: string }
  }
  const latest = release(tags.latest)!
  const taken = Object.keys(versions)
    .map(release)
    .filter((each) => each !== undefined)
    .filter(
      (each) => each[0] === from[0] && (each[0] > 0 || each[1] === from[1])
    )
    .filter((each) => newer(each, latest) <= 0 && newer(each, from) >= 0)
    .sort(newer)
    .at(-1)
  return { latest, taken: taken ?? from }
}

let table = readFileSync(TABLE, "utf8")
const lines = [...table.matchAll(/^ +"?([@\w/.-]+)"?: "\^(\d+\.\d+\.\d+)",$/gm)]
const found = await Promise.all(
  lines.map(async ([line, name, version]) => ({
    line,
    name: name!,
    version: version!,
    ...(await newest(name!, release(version!)!)),
  }))
)
for (const { line, name, version, latest, taken } of found) {
  if (taken.join(".") !== version) {
    table = table.replace(line, line.replace(version, taken.join(".")))
    console.log(`${name} ${version} → ${taken.join(".")}`)
  }
  if (newer(latest, taken) > 0)
    console.log(
      `${name} stays on ${taken.join(".")}: ${latest.join(".")} is out`
    )
}
if (!process.argv.includes("--check")) writeFileSync(TABLE, table)
