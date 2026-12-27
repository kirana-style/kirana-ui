import { expect, it } from "vite-plus/test"

import { entryParts, groupOf, groups, reasonOf } from "./install-matrix"

it("groups the matrix by template, each named for a person", () => {
  expect(
    groups([
      { framework: "vue", template: "nuxt" },
      { framework: "react", template: "vite-react" },
      { framework: "react", template: "vite-react" },
    ])
  ).toEqual([
    { id: "vite-react", label: "React · Vite, 2 entries" },
    { id: "nuxt", label: "Vue · Nuxt, 1 entry" },
  ])
  expect(groupOf("vue-reka-luma@nuxt--turbo--biome/phosphor/bun")).toBe("nuxt")
})

it("reads an entry's icons and runner whether it names a skeleton or not", () => {
  expect(entryParts("react-kirana-nova/hugeicons")).toMatchObject({
    combination: "react-kirana-nova",
    style: "nova",
    named: "",
    icons: "hugeicons",
    runner: undefined,
    unknown: [],
  })
  expect(entryParts("vue-reka-luma@nuxt--turbo--biome/bun")).toMatchObject({
    named: "nuxt--turbo--biome",
    icons: undefined,
    runner: "bun",
  })
  expect(entryParts("react-base-nova/pnpm/lucide/nope")).toMatchObject({
    icons: "lucide",
    runner: "pnpm",
    unknown: ["nope"],
  })
  // An entry that names no skeleton is in its framework's first template's group.
  expect(groupOf("react-kirana-nova/hugeicons")).toBe("vite-react")
})

it("says why a command failed, and whether running it again helps", () => {
  expect(
    reasonOf(
      '➤ YN0016: │ @kirana-style/registry@npm:0.4.6: All versions satisfying "0.4.6" are quarantined'
    )
  ).toContain("passes once the release is older")
  expect(
    reasonOf(
      "➤ YN0028: · The lockfile would have been created by this install, which is explicitly forbidden."
    )
  ).toContain("immutable")
  expect(reasonOf("error: ConnectionRefused downloading tarball")).toContain(
    "run the entry again"
  )
  // An inlined icon Kirana could not read from its CDN.
  expect(
    reasonOf(
      "https://cdn.jsdelivr.net/npm/x/icon.svg: could not be fetched: fetch failed"
    )
  ).toContain("the network")
  expect(reasonOf("https://x/y.json: answered 503")).toContain("the network")
  expect(reasonOf("https://x/y.json: took longer than 30 seconds")).toContain(
    "the network"
  )
  // Otherwise the last line that reads as an error, without its colours.
  expect(
    reasonOf(
      "building\n\u001B[31mapp.vue(3,28): error TS2307: Cannot find module 'x'\u001B[0m\nTasks: 0 successful"
    )
  ).toBe("app.vue(3,28): error TS2307: Cannot find module 'x'")
  expect(reasonOf("done")).toBe("")
})
