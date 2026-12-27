/**
 * Mounting a registry item for one test, as the preview's page mounts it (`src/app.ts`), with its
 * base's toasters, and what went wrong while it was on the page.
 */
import { ErrorHandler, createComponent } from "@angular/core"
import type { Type } from "@angular/core"
import { createApplication } from "@angular/platform-browser"
import { onTestFinished } from "vite-plus/test"

import { waitForStyles } from "@kirana-style/vite/client"
import { frames, watchPage } from "@workspace/vite-config/browser-page"
import { previews as kiranaPreviews } from "@workspace/registry/bases/angular-kirana/previews"
import { previews as ngPreviews } from "@workspace/registry/bases/angular-ng/previews"
import { previews as uisdkPreviews } from "@workspace/registry/bases/angular-uisdk/previews"

import { KiranaToasters, NgToasters, UisdkToasters } from "../src/toasters"

export const BASES = {
  ng: ngPreviews,
  uisdk: uisdkPreviews,
  kirana: kiranaPreviews,
}

/** Each base's toasters, which its pages draw after the item. */
const TOASTERS = {
  ng: NgToasters,
  uisdk: UisdkToasters,
  kirana: KiranaToasters,
}

/** Lets Angular and the item settle: two frames, in which it runs what a signal's change left. */
export const settle = frames

/**
 * `components` mounted on the page in an application of their own, destroyed when the test ends.
 * `errors` collects every error the page raised meanwhile, Angular's own handler's included, and
 * every form a press submitted.
 */
export async function mountComponent(...components: Type<unknown>[]) {
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const app = await createApplication({
    providers: [
      {
        provide: ErrorHandler,
        useValue: {
          handleError: (error: unknown) => watch.errors.push(String(error)),
        },
      },
    ],
  })
  onTestFinished(() => {
    app.destroy()
    container.remove()
    watch.stop()
  })
  try {
    for (const component of components) {
      const { hostView, location } = createComponent(component, {
        environmentInjector: app.injector,
      })
      container.append(location.nativeElement as HTMLElement)
      app.attachView(hostView)
    }
    // Their inputs set before anything they left for later runs, as the page draws an item.
    app.tick()
  } catch (error) {
    watch.errors.push(String(error))
  }
  await settle()
  // What the item loaded on mounting has compiled by now.
  await settle()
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
  return mountComponent(component, TOASTERS[base])
}
