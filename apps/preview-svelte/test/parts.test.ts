/**
 * What a part draws for what it is given, on every base: a page's link with an `href` is a link and
 * without one a button, drawn the same and reached by the keyboard; a slider draws a thumb for each
 * value of a list and one for one number; a switch is read as a switch; a select's choice reaches
 * its caller's `onValueChange`.
 */
import { flushSync, mount, unmount } from "svelte"
import { describe, expect, it, onTestFinished } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { watchPage } from "@workspace/vite-config/browser-page"

import Parts from "./Parts.svelte"
import { mountItem, settle } from "./page"

const PARTS = ["pagination", "slider"]

const modules = {
  ark: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/svelte-ark/ui/*/index.ts"
  ),
  bits: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/svelte-bits/ui/*/index.ts"
  ),
  uisdk: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/svelte-uisdk/ui/*/index.ts"
  ),
  kirana: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/svelte-kirana/ui/*/index.ts"
  ),
}

type Base = keyof typeof modules

/** The `for` of each label in `container` that names no input. */
function unlabelled(container: HTMLElement) {
  const labels = [...container.querySelectorAll<HTMLLabelElement>("label[for]")]
  expect(labels.length).toBeGreaterThan(0)
  return labels
    .filter((label) => label.control?.localName !== "input")
    .map((label) => label.htmlFor)
}

/** One base's parts for the fixture, by their export names. */
async function partsOf(base: Base) {
  const loaded = await Promise.all(
    PARTS.map((part) =>
      modules[base][
        `../../../registry/bases/svelte-${base}/ui/${part}/index.ts`
      ]!()
    )
  )
  return Object.assign({}, ...loaded) as Record<string, unknown>
}

describe.each(Object.keys(modules) as Base[])("%s", (base) => {
  it("draws a page's link and a slider for what each is given", async () => {
    const ui = await partsOf(base)
    const watch = watchPage()
    const container = document.createElement("div")
    document.body.append(container)
    const app = mount(Parts, { target: container, props: { ui } })
    flushSync()
    onTestFinished(async () => {
      await unmount(app)
      container.remove()
      watch.stop()
    })
    await settle()

    const links = [
      ...container.querySelectorAll<HTMLElement>(
        '[data-slot="pagination-link"]'
      ),
    ]
    expect(links.map((link) => link.localName)).toEqual([
      "button",
      "button",
      "a",
      "button",
      "button",
    ])
    const [previous, current, link, button] = links
    expect(previous).toHaveAttribute("type", "button")
    expect(current).toHaveAttribute("aria-current", "page")
    expect(link).toHaveAttribute("href", "#two")
    // Drawn as the link: the same classes.
    expect(button!.className).toBe(link!.className)
    current!.focus()
    expect(document.activeElement).toBe(current)

    const thumbs = (testId: string) =>
      container.querySelectorAll(
        `[data-testid="${testId}"] [data-slot="slider-thumb"]`
      ).length
    expect(thumbs("one-number")).toBe(1)
    expect(thumbs("a-list")).toBe(2)
    expect(watch.errors).toEqual([])
  })

  it("switch-demo's switch is read as a switch, named by its label", async () => {
    const { errors } = await mountItem(base, "switch-demo")
    await expect
      .element(page.getByRole("switch", { name: "Airplane Mode" }))
      .toBeInTheDocument()
    expect(errors).toEqual([])
  })

  it("combobox-example's labels name their inputs", async () => {
    const { container, errors } = await mountItem(base, "combobox-example")
    expect(unlabelled(container)).toEqual([])
    expect(errors).toEqual([])
  })

  it("button-group-select's choice reaches its caller", async () => {
    const { container, errors } = await mountItem(base, "button-group-select")
    const trigger = container.querySelector<HTMLElement>(
      '[data-slot="select-trigger"]'
    )!
    expect(trigger.textContent).toContain("$")
    await userEvent.click(trigger)
    await userEvent.click(page.getByRole("option", { name: /Euro/ }))
    // The trigger shows the caller's own state, which only its handler moves.
    await expect.poll(() => trigger.textContent).toContain("€")
    expect(errors).toEqual([])
  })
})
