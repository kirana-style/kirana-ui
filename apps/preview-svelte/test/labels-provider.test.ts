/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one, and its `closeLabel` when it is given one. On Kirana Primitives' base, the words the
 * primitives write for assistive technology follow it too.
 */
import { flushSync, mount, unmount } from "svelte"
import type { Component } from "svelte"
import { describe, expect, it, onTestFinished } from "vite-plus/test"

import type { LabelOverrides } from "@workspace/registry/lib/labels.ts"
import { watchPage } from "@workspace/vite-config/browser-page"

import LabelsDialog from "./LabelsDialog.svelte"
import LabelsKirana from "./LabelsKirana.svelte"
import { settle } from "./page"

const DIALOGS = {
  ark: () => import("@workspace/registry/bases/svelte-ark/ui/dialog/index.ts"),
  bits: () =>
    import("@workspace/registry/bases/svelte-bits/ui/dialog/index.ts"),
  uisdk: () =>
    import("@workspace/registry/bases/svelte-uisdk/ui/dialog/index.ts"),
  kirana: () =>
    import("@workspace/registry/bases/svelte-kirana/ui/dialog/index.ts"),
}

type Base = keyof typeof DIALOGS

/** `component` on the page with `props`, unmounted when the test ends. */
async function show<Props extends Record<string, unknown>>(
  component: Component<Props>,
  props: Props
) {
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const app = mount(component, { target: container, props })
  flushSync()
  onTestFinished(async () => {
    await unmount(app)
    container.remove()
    watch.stop()
  })
  await settle()
  await settle()
  return { errors: watch.errors }
}

/** A dialog open on `base`, inside the providers given, unmounted when the test ends. */
async function draw(
  base: Base,
  props: {
    closeLabel?: string | undefined
    outer?: LabelOverrides | undefined
    inner?: LabelOverrides | undefined
  } = {}
) {
  const ui = await DIALOGS[base]()
  return show(LabelsDialog, { ui, ...props })
}

/**
 * The open dialog's close button's name: its hidden text, which its icon adds nothing to. It is the
 * dialog's one button.
 */
async function closeName() {
  const buttons = () =>
    document.querySelectorAll<HTMLElement>(
      '[data-slot="dialog-content"] button'
    )
  await expect.poll(() => buttons().length).toBe(1)
  return buttons()[0]?.textContent?.trim()
}

describe.each(Object.keys(DIALOGS) as Base[])("%s", (base) => {
  it("names the close button in English without a provider", async () => {
    const { errors } = await draw(base)
    expect(await closeName()).toBe("Close")
    expect(errors).toEqual([])
  })

  it("names it from the provider", async () => {
    const { errors } = await draw(base, {
      outer: { dialog: { close: "Fermer" } },
    })
    expect(await closeName()).toBe("Fermer")
    expect(errors).toEqual([])
  })

  it("names it from its own prop over the provider's", async () => {
    const { errors } = await draw(base, {
      outer: { dialog: { close: "Fermer" } },
      closeLabel: "Schließen",
    })
    expect(await closeName()).toBe("Schließen")
    expect(errors).toEqual([])
  })

  it("keeps an outer provider's strings an inner one does not name", async () => {
    const { errors } = await draw(base, {
      outer: { dialog: { close: "Fermer" } },
      inner: { sheet: { close: "Zamknij" } },
    })
    expect(await closeName()).toBe("Fermer")
    expect(errors).toEqual([])
  })
})

/** An attribute of the first element of `slot` on the page. */
function attribute(slot: string, name: string) {
  return document.querySelector(`[data-slot="${slot}"]`)?.getAttribute(name)
}

describe("kirana's carousel, message scroller and rating", () => {
  it("write their words for assistive technology in English without a provider", async () => {
    const { errors } = await show(LabelsKirana, {})
    expect(attribute("carousel", "aria-roledescription")).toBe("carousel")
    expect(attribute("carousel-item", "aria-roledescription")).toBe("slide")
    expect(attribute("message-scroller-viewport", "aria-label")).toBe(
      "Messages"
    )
    expect(attribute("rating-item", "aria-label")).toBe("1 of 5")
    expect(errors).toEqual([])
  })

  it("write them from the provider", async () => {
    const labels: LabelOverrides = {
      carousel: { carousel: "Karussell", slide: "Folie" },
      messageScroller: { label: "Nachrichten" },
      rating: { item: (value, count) => `${value} von ${count}` },
    }
    const { errors } = await show(LabelsKirana, { labels })
    expect(attribute("carousel", "aria-roledescription")).toBe("Karussell")
    expect(attribute("carousel-item", "aria-roledescription")).toBe("Folie")
    expect(attribute("message-scroller-viewport", "aria-label")).toBe(
      "Nachrichten"
    )
    expect(attribute("rating-item", "aria-label")).toBe("1 von 5")
    expect(errors).toEqual([])
  })
})
