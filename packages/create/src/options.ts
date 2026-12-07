/**
 * A template's options: files only some projects want, which `init --template … --with <name>`
 * writes and leaves out otherwise. The archive holds them, its root `package.json` declares them
 * (`kirana-template.options`), and the templates' index lists their titles for Get Code.
 */
import type { Tooling } from "./catalog.ts"

export type TemplateOption = {
  title: string
  description: string
  /** The files the option writes, by path from the project's root. */
  files: Readonly<Record<string, string>>
}

/** A GitHub Actions expression, built so no formatter reads it as an interpolation. */
const expression = (text: string) => ["$", "{{ ", text, " }}"].join("")

/**
 * The checks on GitHub, for a project Vite+ checks: the task its pre-push hook runs, on the
 * Node.js `.node-version` names and the package manager `package.json` does. Each action is
 * pinned to a release's commit and the runner to an image.
 */
const CI_WORKFLOW = [
  "name: CI",
  "",
  "on:",
  "  push:",
  "    branches: [main]",
  "  pull_request:",
  "",
  "permissions:",
  "  contents: read",
  "",
  "concurrency:",
  `  group: ci-${expression("github.ref")}`,
  "  cancel-in-progress: true",
  "",
  "jobs:",
  "  check:",
  "    runs-on: ubuntu-26.04",
  "    steps:",
  "      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1",
  "        with:",
  "          persist-credentials: false",
  "",
  "      # Vite+, with the Node.js in .node-version and the package manager package.json names, and",
  "      # the project installed from its lockfile.",
  "      - uses: voidzero-dev/setup-vp@cab1ab9eaff52d4857875f4f2c016e36af8f2c76 # v1.22.0",
  "        with:",
  "          node-version-file: .node-version",
  "          cache: true",
  "          run-install: |",
  '            - args: ["--frozen-lockfile"]',
  "",
  "      # What the pre-push hook runs: check, styles, typecheck and build.",
  "      - run: vp run prepush",
  "",
].join("\n")

/** The options a skeleton's archive carries, by name: a CI workflow where Vite+ checks it. */
export function templateOptions(
  tooling: Tooling
): Readonly<Record<string, TemplateOption>> {
  if (tooling !== "vite-plus") return {}
  return {
    ci: {
      title: "CI workflow",
      description:
        "A GitHub Actions workflow that runs the project's checks on every push to main and every pull request",
      files: { ".github/workflows/ci.yml": CI_WORKFLOW },
    },
  }
}

/** The declaration `init` follows, for the root `package.json`'s `kirana-template`. */
export function declaredOptions(tooling: Tooling) {
  const options = Object.entries(templateOptions(tooling))
  return options.length === 0
    ? {}
    : {
        options: Object.fromEntries(
          options.map(([name, { title, description, files }]) => [
            name,
            { title, description, files: Object.keys(files) },
          ])
        ),
      }
}

/** What the templates' index says of them, for a picker: title and description. */
export function listedOptions(tooling: Tooling) {
  const options = Object.entries(templateOptions(tooling))
  return options.length === 0
    ? {}
    : {
        options: Object.fromEntries(
          options.map(([name, { title, description }]) => [
            name,
            { title, description },
          ])
        ),
      }
}
