/**
 * Mounting a registry item for one test, as the preview page mounts it (`Preview`, its providers
 * and toasters), and what went wrong while it was on the page.
 */
import type { ComponentType } from "react"
import { act as reactAct } from "react"
import { createRoot } from "react-dom/client"
import { onTestFinished } from "vite-plus/test"

import { waitForStyles } from "@kirana-style/vite/client"
import { frames, watchPage } from "@workspace/vite-config/browser-page"

import { Preview, loadItem } from "../src/preview"

/**
 * React's `act`, told it is in a test for as long as it runs, as React Testing Library tells it:
 * React reports an `act` outside an act environment ("The current testing environment is not
 * configured to support act"), and inside one an update outside `act`, which every real click
 * the tests make is.
 */
export async function act(work: () => unknown) {
  const scope = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
  scope.IS_REACT_ACT_ENVIRONMENT = true
  try {
    await reactAct(async () => {
      await work()
    })
  } finally {
    scope.IS_REACT_ACT_ENVIRONMENT = false
  }
}

/** Lets React and the item settle: pending effects, then two frames. */
export async function settle() {
  await act(async () => frames())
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
 * the page raised meanwhile (a thrown render, a rejected promise, React's own reports) and every
 * form a press submitted.
 */
export async function mountItem(base: string, item: string) {
  const Item = (await loadItem(base, item)) as ComponentType | undefined
  if (!Item) throw new Error(`no ${base}/${item}`)
  // The toasters `Preview` loads lazily, compiled before the item mounts, and Kirana's stylesheet
  // waited for once they and the item have: a stylesheet that changes after mounting restyles
  // the page, and a chart's entrance ends at a repaint.
  await Promise.all([
    base === "uisdk"
      ? import("@workspace/registry/bases/react-uisdk/ui/sonner")
      : import("@workspace/registry/bases/react-base/ui/sonner"),
    base === "uisdk"
      ? import("@workspace/registry/bases/react-uisdk/ui/toast")
      : base === "kirana"
        ? import("@workspace/registry/bases/react-kirana/ui/toast")
        : import("@workspace/registry/bases/react-base/ui/toast"),
  ])
  await waitForStyles()
  await loadPageFont()
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container, {
    onUncaughtError: (error) => watch.errors.push(String(error)),
    onCaughtError: (error) => watch.errors.push(String(error)),
  })
  await act(async () => root.render(<Preview base={base} Item={Item} />))
  await settle()
  // What the item loaded on mounting (a toaster, a lazy part) has compiled by now.
  await settle()
  let mounted = true
  const unmount = async () => {
    if (!mounted) return
    mounted = false
    await act(async () => root.unmount())
    container.remove()
    watch.stop()
  }
  onTestFinished(unmount)
  return { container, errors: watch.errors, unmount }
}
