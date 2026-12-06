/**
 * A composed skeleton in its own formatter's layout: the files written to a folder of their own,
 * the tooling's formatter run there with the skeleton's settings (Prettier, Oxfmt, Biome, or
 * Oxfmt with Vite+'s `fmt` options), and read back. So a new project's `format:check` passes on
 * what the template wrote, whatever the formatter makes of JSON, Markdown, HTML or a component.
 *
 * The formatters are this repository's development dependencies, at the releases the skeletons
 * install (`packages/create/src/versions.ts`); `formatterVersions` fails when one has moved apart.
 */
import { spawn } from "node:child_process"
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"

import type { Skeleton } from "../packages/create/src/compose"
import { APPS } from "../packages/create/src/apps"
import { vitePlusFmt } from "../packages/create/src/tooling"
import { VERSIONS } from "../packages/create/src/versions"

const ROOT = join(import.meta.dirname, "..")
const BIN = join(ROOT, "node_modules", ".bin")

/** The formatter's package per tooling; Vite+ formats with the Oxfmt it carries. */
const FORMATTERS = {
  eslint: ["prettier", "prettier-plugin-svelte"],
  oxlint: ["oxfmt"],
  biome: ["@biomejs/biome"],
  "vite-plus": ["oxfmt"],
} as const

/** Fails when an installed formatter is not of the release line the skeletons install. */
export function formatterVersions(): void {
  for (const name of new Set(Object.values(FORMATTERS).flat())) {
    const wanted = VERSIONS[name].replace(/^[\^~]/, "")
    const { version } = JSON.parse(
      readFileSync(join(ROOT, "node_modules", name, "package.json"), "utf8")
    ) as { version: string }
    // A caret's line is the major, a tilde's and a 0.x release's the minor.
    const line = (release: string) =>
      release
        .split(".")
        .slice(
          0,
          VERSIONS[name].startsWith("^") && !wanted.startsWith("0.") ? 1 : 2
        )
        .join(".")
    if (line(version) !== line(wanted))
      throw new Error(
        `${name} is ${version} here and ${VERSIONS[name]} in the skeletons: move them together (package.json, packages/create/src/versions.ts)`
      )
  }
}

function run(command: string[], cwd: string, stdin?: string) {
  return new Promise<string>((resolve, reject) => {
    const child = spawn(command[0]!, command.slice(1), { cwd })
    let stdout = ""
    let stderr = ""
    child.stdout.on("data", (chunk: Buffer) => (stdout += chunk.toString()))
    child.stderr.on("data", (chunk: Buffer) => (stderr += chunk.toString()))
    child.on("error", reject)
    child.on("close", (code) =>
      code === 0
        ? resolve(stdout)
        : reject(
            new Error(
              `${command.join(" ")} in ${cwd} exited ${code}\n${stdout}${stderr}`
            )
          )
    )
    child.stdin.end(stdin ?? "")
  })
}

/** The skeleton's files as its formatter leaves them. */
export async function formatSkeleton(
  skeleton: Skeleton,
  files: Map<string, string>
): Promise<Map<string, string>> {
  const folder = mkdtempSync(join(tmpdir(), "kirana-ui-skeleton-"))
  try {
    for (const [path, text] of files) {
      mkdirSync(dirname(join(folder, path)), { recursive: true })
      writeFileSync(join(folder, path), text)
    }
    // Prettier loads its Svelte plugin from the project's packages.
    symlinkSync(join(ROOT, "node_modules"), join(folder, "node_modules"))
    const kept = new Map<string, string>()
    switch (skeleton.tooling) {
      case "eslint":
        await run(
          [join(BIN, "prettier"), "--write", ".", "--log-level", "warn"],
          folder
        )
        break
      case "oxlint":
        await run([join(BIN, "oxfmt")], folder)
        break
      case "vite-plus": {
        // `vp fmt` would evaluate `vite.config.ts`, whose plugins are not installed here: Oxfmt
        // itself, given the options that file holds.
        const settings = join(folder, ".oxfmtrc.json")
        writeFileSync(
          settings,
          JSON.stringify(vitePlusFmt(APPS[skeleton.template]))
        )
        await run([join(BIN, "oxfmt")], folder)
        rmSync(settings)
        break
      }
      case "biome": {
        // Its plugins are the project's packages, not this repository's: format without them,
        // then `biome.json` as written, by the same settings.
        const settings = files.get("biome.json")!
        const { plugins: _, ...rest } = JSON.parse(settings) as {
          plugins?: unknown
        }
        writeFileSync(join(folder, "biome.json"), JSON.stringify(rest))
        await run([join(BIN, "biome"), "format", "--write", "."], folder)
        kept.set(
          "biome.json",
          await run(
            [join(BIN, "biome"), "format", "--stdin-file-path=biome.json"],
            folder,
            settings
          )
        )
        break
      }
    }
    return new Map(
      [...files.keys()].map((path) => [
        path,
        kept.get(path) ?? readFileSync(join(folder, path), "utf8"),
      ])
    )
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}
