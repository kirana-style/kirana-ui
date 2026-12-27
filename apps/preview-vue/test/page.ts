/**
 * Mounting a registry item for one test, as the preview's page mounts it (`Host.vue`, the icon
 * library provided as `src/main.ts` provides it), and what went wrong while it was on the page.
 */
import type { Component } from "vue"
import { computed, createApp, nextTick } from "vue"
import { onTestFinished } from "vite-plus/test"

import { waitForStyles } from "@kirana-style/vite/client"
import { frames, watchPage } from "@workspace/vite-config/browser-page"
import { previews as arkPreviews } from "@workspace/registry/bases/vue-ark/previews.ts"
import { previews as rekaPreviews } from "@workspace/registry/bases/vue-reka/previews.ts"
import { previews as uisdkPreviews } from "@workspace/registry/bases/vue-uisdk/previews.ts"
import { previews as kiranaPreviews } from "@workspace/registry/bases/vue-kirana/previews.ts"
import { ICON_LIBRARY } from "@workspace/registry/icons/vue.ts"

import { design } from "../src/design"
import Host from "./Host.vue"

export const BASES = {
  ark: arkPreviews,
  reka: rekaPreviews,
  uisdk: uisdkPreviews,
  kirana: kiranaPreviews,
}

/** Lets Vue and the item settle: the next tick, then two frames. */
export async function settle() {
  await nextTick()
  await frames()
  await nextTick()
}

/** `component` mounted on the page with the preview's providers, unmounted when the test ends. */
export async function mountComponent(
  component: Component,
  props: Record<string, unknown> = {}
) {
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const app = createApp(component, props)
  app.config.errorHandler = (error) => watch.errors.push(String(error))
  app.provide(
    ICON_LIBRARY,
    computed(() => design.value.system.iconLibrary)
  )
  app.mount(container)
  await settle()
  // What the item loaded on mounting has compiled by now.
  await settle()
  onTestFinished(() => {
    app.unmount()
    container.remove()
    watch.stop()
  })
  return { container, errors: watch.errors }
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
 * The item `base/item` on the page, as its preview page holds it. Its module is loaded first and,
 * the first time, Kirana's stylesheet waited for, as React's tests mount every item: a
 * stylesheet that changes after mounting restyles the page, so a title read before its styles
 * arrive has none of them, and a list laid out before them has no height to end it.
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
  return mountComponent(Host, { base, item: component })
}
