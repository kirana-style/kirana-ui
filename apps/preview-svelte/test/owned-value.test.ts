/**
 * A control given `value` with `onValueChange` shows its owner's value, on every base: a press the
 * owner refuses leaves it as it was, and the owner can set it from outside after a change from
 * inside. A part that wrote its own value first would show a refused press, and one that was only
 * given the value would stop following it once it had written it.
 */
import { flushSync, mount, unmount } from "svelte"
import { describe, expect, it, onTestFinished } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { watchPage } from "@workspace/vite-config/browser-page"

import OwnedValue from "./OwnedValue.svelte"
import { settle } from "./page"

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

/** One base's parts for the fixture: its toggle group, accordion and slider. */
async function partsOf(base: Base) {
  const loaded = await Promise.all(
    ["toggle-group", "accordion", "slider"].map((part) =>
      modules[base][
        `../../../registry/bases/svelte-${base}/ui/${part}/index.ts`
      ]!()
    )
  )
  return Object.assign({}, ...loaded) as Record<string, unknown>
}

/** The fixture on the page, `accept` deciding each change. */
async function draw(base: Base, accept: (control: string) => boolean) {
  const ui = await partsOf(base)
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  const app = mount(OwnedValue, { target: container, props: { ui, accept } })
  flushSync()
  onTestFinished(async () => {
    await unmount(app)
    container.remove()
    watch.stop()
  })
  await settle()
  return { container, errors: watch.errors }
}

/** A toggle group's item by its text: a button, or a radio in a single group on some bases. */
function item(name: string) {
  const found = [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="toggle-group-item"]'
    ),
  ].find((each) => each.textContent?.trim() === name)
  if (!found) throw new Error(`no item ${name}`)
  return found
}

/** A slider's value, as its thumb says it: its `aria-valuenow`, or a native range's own value. */
const valueOf = (thumb: Element) =>
  thumb.getAttribute("aria-valuenow") ?? (thumb as HTMLInputElement).value

/** Whether the item is pressed, as its attributes say. */
const pressed = (name: string) =>
  item(name).getAttribute("aria-pressed") ??
  item(name).getAttribute("aria-checked")

describe.each(Object.keys(modules) as Base[])("%s", (base) => {
  it("a toggle group shows the value its owner keeps", async () => {
    const { errors } = await draw(base, () => false)
    expect(pressed("A")).toBe("true")
    await userEvent.click(item("A"))
    await settle()
    expect(pressed("A")).toBe("true")
    await userEvent.click(item("B"))
    await settle()
    expect(pressed("B")).toBe("false")
    expect(pressed("A")).toBe("true")
    // And from outside, the press it refused.
    await userEvent.click(page.getByTestId("press-b"))
    await settle()
    expect(pressed("B")).toBe("true")
    expect(pressed("A")).toBe("false")
    expect(errors).toEqual([])
  })

  it("a toggle group set from outside after a press from inside", async () => {
    const { errors } = await draw(base, () => true)
    await userEvent.click(item("A"))
    await settle()
    expect(pressed("A")).toBe("false")
    await userEvent.click(page.getByTestId("press-b"))
    await settle()
    expect(pressed("B")).toBe("true")
    expect(errors).toEqual([])
  })

  it("an accordion closed from inside opens again from outside", async () => {
    const { errors } = await draw(base, () => true)
    const trigger = page.getByRole("button", { name: "One" })
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
    await userEvent.click(trigger)
    await expect.element(trigger).toHaveAttribute("aria-expanded", "false")
    await userEvent.click(page.getByTestId("open-one"))
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
    expect(errors).toEqual([])
  })

  it("an accordion stays open when its owner refuses to close it", async () => {
    const { errors } = await draw(base, (control) => control !== "accordion")
    const trigger = page.getByRole("button", { name: "One" })
    await userEvent.click(trigger)
    await settle()
    await expect.element(trigger).toHaveAttribute("aria-expanded", "true")
    expect(errors).toEqual([])
  })

  it("a slider moved from inside is set again from outside", async () => {
    const { errors } = await draw(base, () => true)
    const thumb = page.getByRole("slider")
    expect(document.querySelectorAll('[data-slot="slider-thumb"]').length).toBe(
      1
    )
    thumb.element().focus()
    await userEvent.keyboard("{ArrowRight}")
    await settle()
    await expect.element(page.getByTestId("amount")).toHaveTextContent("41")
    await expect.poll(() => valueOf(thumb.element())).toBe("41")
    await userEvent.click(page.getByTestId("set-amount"))
    await expect.poll(() => valueOf(thumb.element())).toBe("70")
    expect(errors).toEqual([])
  })

  it("a slider stays where its owner keeps it", async () => {
    const { errors } = await draw(base, (control) => control !== "slider")
    const thumb = page.getByRole("slider")
    thumb.element().focus()
    await userEvent.keyboard("{ArrowRight}")
    await settle()
    await expect.element(page.getByTestId("amount")).toHaveTextContent("40")
    expect(valueOf(thumb.element())).toBe("40")
    expect(errors).toEqual([])
  })
})
