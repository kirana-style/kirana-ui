/**
 * Mounting a registry item for one test, as the preview's page mounts it (`Host.svelte`), and what
 * went wrong while it was on the page.
 */
import { flushSync, mount, unmount } from "svelte"
import { onTestFinished } from "vite-plus/test"

import { waitForStyles } from "@kirana-style/vite/client"
import { frames, watchPage } from "@workspace/vite-config/browser-page"
import { previews as arkPreviews } from "@workspace/registry/bases/svelte-ark/previews.ts"
import { previews as bitsPreviews } from "@workspace/registry/bases/svelte-bits/previews.ts"
import { previews as uisdkPreviews } from "@workspace/registry/bases/svelte-uisdk/previews.ts"
import { previews as kiranaPreviews } from "@workspace/registry/bases/svelte-kirana/previews.ts"

import Host from "./Host.svelte"

export const BASES = {
  ark: arkPreviews,
  bits: bitsPreviews,
  uisdk: uisdkPreviews,
  kirana: kiranaPreviews,
}

/** Lets Svelte and the item settle: pending effects, then two frames. */
export async function settle() {
  flushSync()
  await frames()
  flushSync()
}

/**
 * The items loaded so far whose styles Kirana's stylesheet holds: a module loaded again compiles
 * nothing, so it is not waited for again.
 */
const settled = new Set<string>()

/**
 * `items` of `base` loaded together, and Kirana's stylesheet waited for once for them all, so each
 * then mounts at once. An item that fails to load is left to fail where it is mounted.
 */
export async function loadItems(base: keyof typeof BASES, items: string[]) {
  const loaded = await Promise.allSettled(
    items.map((item) => BASES[base][item]?.())
  )
  await waitForStyles()
  items.forEach((item, index) => {
    if (loaded[index]?.status === "fulfilled") settled.add(`${base}/${item}`)
  })
}

/**
 * The page's font, loaded before an item mounts, as a page that has shown text already has it: an
 * item laid out in the fallback font is laid out again once the font arrives, so a test would read
 * one layout or the other by chance.
 */
async function loadPageFont() {
  await document.fonts.load(`1em ${getComputedStyle(document.body).fontFamily}`)
}

/**
 * The item `base/item` on the page, unmounted when the test ends. `errors` collects every error
 * the page raised meanwhile and every form a press submitted. Its module is loaded first and, the
 * first time, Kirana's stylesheet waited for, as React's tests mount every item: a stylesheet
 * that changes after mounting restyles the page, so a title read before its styles arrive has none
 * of them, and a list laid out before them has no height to end it.
 */
export async function mountItem(base: keyof typeof BASES, item: string) {
  const load = BASES[base][item]
  if (!load) throw new Error(`no ${base}/${item}`)
  const { default: component } = await load()
  if (!settled.has(`${base}/${item}`)) {
    await waitForStyles()
    settled.add(`${base}/${item}`)
  }
  await loadPageFont()
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  let app: ReturnType<typeof mount> | undefined
  try {
    app = mount(Host, { target: container, props: { item: component } })
  } catch (error) {
    watch.errors.push(String(error))
  }
  await settle()
  // What the item loaded on mounting has compiled by now.
  await settle()
  onTestFinished(async () => {
    if (app) await unmount(app)
    container.remove()
    watch.stop()
  })
  return { container, errors: watch.errors }
}
