/**
 * Mounting a registry item for one test, as the preview's page mounts it (`src/main.tsx`: the icon
 * library's and the language's contexts), and what went wrong while it was on the page.
 */
import type { Component } from "solid-js"
import type { JSX } from "@solidjs/web"
import { Errored, Loading } from "solid-js"
import { render } from "@solidjs/web"
import { onTestFinished } from "vite-plus/test"

import { waitForStyles } from "@kirana-style/vite/client"
import { frames, watchPage } from "@workspace/vite-config/browser-page"
import { LanguageContext as KiranaLanguageContext } from "@workspace/registry/bases/solid-kirana/components/language-selector.tsx"
import { previews as kiranaPreviews } from "@workspace/registry/bases/solid-kirana/previews.ts"
import { IconLibraryContext as KiranaIconLibraryContext } from "@workspace/registry/bases/solid-kirana/ui/icon-placeholder.tsx"
import { LanguageContext } from "@workspace/registry/bases/solid-uisdk/components/language-selector.tsx"
import { previews as uisdkPreviews } from "@workspace/registry/bases/solid-uisdk/previews.ts"
import { IconLibraryContext } from "@workspace/registry/bases/solid-uisdk/ui/icon-placeholder.tsx"

import { design } from "../src/design"

/** Each base's example pages, as the preview's routes hold them. */
export const BASES = { uisdk: uisdkPreviews, kirana: kiranaPreviews }

/** Lets Solid and the item settle: two frames. */
export const settle = frames

/** `view` on the page in the preview's contexts, disposed when the test ends. */
export async function mountView(view: () => JSX.Element) {
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const dispose = render(
    () => (
      <Errored
        // Solid 2 hands the fallback the error as an accessor.
        fallback={(error) => {
          watch.errors.push(String(error()))
          return null
        }}
      >
        {/* Both bases' contexts: a part reads its own base's. */}
        <IconLibraryContext value={() => design().system.iconLibrary}>
          <KiranaIconLibraryContext value={() => design().system.iconLibrary}>
            <LanguageContext value={() => design().options.language}>
              <KiranaLanguageContext value={() => design().options.language}>
                {/* Solid 2 reads a lazy part's module as an async value, which needs a boundary. */}
                <Loading>{view()}</Loading>
              </KiranaLanguageContext>
            </LanguageContext>
          </KiranaIconLibraryContext>
        </IconLibraryContext>
      </Errored>
    ),
    container
  )
  await settle()
  // What the item loaded on mounting has compiled by now.
  await settle()
  onTestFinished(() => {
    dispose()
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
 * The example `item` of `base` on the page, as its preview page holds it. Its module is loaded
 * first and, the first time, Kirana's stylesheet waited for, as React's tests mount every
 * item: a stylesheet that changes after mounting restyles the page, so a title read before its
 * styles arrive has none of them, and a list laid out before them has no height to end it.
 */
export async function mountItem(base: keyof typeof BASES, item: string) {
  const load = BASES[base][item]
  if (!load) throw new Error(`no ${base}/${item}`)
  const { default: Item } = (await load()) as { default: Component }
  if (!settled.has(`${base}/${item}`)) {
    await waitForStyles()
    settled.add(`${base}/${item}`)
  }
  await loadPageFont()
  return mountView(() => <Item />)
}
