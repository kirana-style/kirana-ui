/**
 * The project skeletons Get Code offers, written into the site's static files beside the registry:
 * every combination the catalog allows (`packages/create`), each composed from its app, tooling
 * and workspace layers and packed as `r/templates/<id>.tgz`, and `r/templates/index.json`, the
 * list in Kirana's registry-templates schema, which `kirana-style ui init --template
 * @kirana/<id>` reads next to the registry's index (each archive relative to it).
 *
 *   bun scripts/templates.ts [<out dir>]   # what `vp run templates` runs; default the site's static files
 *
 * Kirana's and Vite+'s releases are this repository's (the catalog in package.json).
 */
import { listedOptions } from "../packages/create/src/options"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { gzipSync } from "node:zlib"

import {
  MONOREPO_LABELS,
  TEMPLATES_PATH,
  TEMPLATE_LABELS,
  TOOLING_LABELS,
} from "../packages/create/src/catalog"
import { everySkeleton, skeletonId } from "../packages/create/src/choices"
import { composeProject, packedManagers } from "../packages/create/src/compose"
import { tar } from "../packages/create/src/tar"
import { siteStatic } from "../packages/vite-config/site-output.js"
import { formatSkeleton, formatterVersions } from "./format-skeleton"

const ROOT = join(import.meta.dirname, "..")
const out = join(process.argv[2] ?? siteStatic, TEMPLATES_PATH)

const catalog = (
  JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")) as {
    workspaces: { catalog: Record<string, string> }
  }
).workspaces.catalog
const versions = {
  kirana: catalog["@kirana-style/core"]!,
  vitePlus: catalog["vite-plus"]!,
}

if (existsSync(out)) rmSync(out, { recursive: true })
mkdirSync(out, { recursive: true })
const skeletons = everySkeleton()
let bytes = 0
/** A skeleton's archive for a package manager: `<id>.tgz`, or `<id>.<manager>.tgz` apart. */
const archiveOf = (id: string, manager?: string) =>
  manager ? `${id}.${manager}.tgz` : `${id}.tgz`
let archives = 0
formatterVersions()
const jobs: (() => Promise<void>)[] = []
for (const skeleton of skeletons) {
  const id = skeletonId(skeleton)
  for (const manager of packedManagers(skeleton)) {
    jobs.push(async () => {
      const files = await formatSkeleton(
        skeleton,
        composeProject(skeleton, versions, { manager })
      )
      const archive = gzipSync(tar(files, id), { level: 9 })
      writeFileSync(join(out, archiveOf(id, manager)), archive)
      bytes += archive.length
      archives++
    })
  }
}
// Each skeleton goes through its own formatter (`format-skeleton.ts`), a few at a time.
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await job()
  })
)
/** A skeleton's archives apart, by package manager (`files` in the schema), if it has any. */
const filesOf = (skeleton: (typeof skeletons)[number]) => {
  const apart = packedManagers(skeleton).filter(
    (manager) => manager !== undefined
  )
  return apart.length
    ? {
        files: Object.fromEntries(
          apart.map((manager) => [
            manager,
            archiveOf(skeletonId(skeleton), manager),
          ])
        ),
      }
    : {}
}
/** A skeleton's title, as the dialog names its parts. */
const titleOf = (skeleton: (typeof skeletons)[number]) =>
  [
    TEMPLATE_LABELS[skeleton.template],
    skeleton.monorepo === "none"
      ? undefined
      : `in a ${MONOREPO_LABELS[skeleton.monorepo]}`,
    `with ${TOOLING_LABELS[skeleton.tooling]}`,
  ]
    .filter(Boolean)
    .join(" ")
writeFileSync(
  join(out, "index.json"),
  `${JSON.stringify(
    {
      $schema: "https://kirana.style/schema/registry-templates.json",
      templates: skeletons.map((skeleton) => ({
        name: skeletonId(skeleton),
        title: titleOf(skeleton),
        file: archiveOf(skeletonId(skeleton)),
        ...filesOf(skeleton),
        ...listedOptions(skeleton.tooling),
        meta: { ...skeleton, versions },
      })),
    },
    null,
    2
  )}\n`
)
console.log(
  `templates: ${skeletons.length} skeletons in ${archives} archives, ${(bytes / 1024).toFixed(0)} KB, in ${out}`
)
