/**
 * What a part draws for what it is given, on every base: a page's link with an `href` is a link and
 * on a `<button>` a button that is never a submit, drawn the same; a slider draws a thumb for each
 * value of a list and one for one number; a switch, a checkbox and a radio are named by their
 * labels, and lose `aria-invalid` once it turns false; a switch inside a drawer is pressed by a
 * click, which a swipe would take. On ui-sdk, a
 * toggle group's `deselectable` reaches ui-sdk, and every carousel of `carousel-example` is named.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { mountComponent, mountItem, settle } from "./page"

/** The `for` of each label in `container` that names no input. */
function unlabelled(container: HTMLElement) {
  const labels = [...container.querySelectorAll<HTMLLabelElement>("label[for]")]
  expect(labels.length).toBeGreaterThan(0)
  return labels
    .filter((label) => label.control?.localName !== "input")
    .map((label) => label.htmlFor)
}

/** Each base's parts (`parts/template.ts`, with its own parts). */
const PARTS = {
  ng: () => import("./parts/ng"),
  uisdk: () => import("./parts/uisdk"),
  kirana: () => import("./parts/kirana"),
}

type Base = keyof typeof PARTS

/** `base`'s parts on the page. */
async function mountParts(base: Base) {
  const { default: parts } = await PARTS[base]()
  return mountComponent(parts)
}

let warnings: string[] = []
beforeEach(() => {
  warnings = []
  vi.spyOn(console, "warn").mockImplementation((...args: unknown[]) => {
    warnings.push(args.map(String).join(" "))
  })
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe.each(Object.keys(PARTS) as Base[])("%s", (base) => {
  it("a page's link on a button is a button, on a link a link", async () => {
    const { container, errors } = await mountParts(base)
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
    expect(current).toHaveAttribute("type", "button")
    expect(current).toHaveAttribute("aria-current", "page")
    expect(link).not.toHaveAttribute("type")
    // Drawn as the link: the same classes.
    expect(button!.className).toBe(link!.className)
    expect(errors).toEqual([])
  })

  it("a slider draws one thumb for one number and one for each value of a list", async () => {
    const { container } = await mountParts(base)
    const thumbs = (testId: string) =>
      container.querySelectorAll(
        `[data-testid="${testId}"] [data-slot="slider-thumb"]`
      ).length
    expect(thumbs("one-number")).toBe(1)
    expect(thumbs("a-list")).toBe(2)
  })

  it("a switch, a checkbox and a radio are named by their labels", async () => {
    const { errors } = await mountParts(base)
    await expect
      .element(page.getByRole("switch", { name: "Airplane Mode" }))
      .toBeInTheDocument()
    await expect
      .element(page.getByRole("checkbox", { name: "Accept terms" }))
      .toBeInTheDocument()
    await expect
      .element(page.getByRole("radio", { name: "Comfortable" }))
      .toBeInTheDocument()
    expect(errors).toEqual([])
  })

  it("combobox-example's labels name their inputs", async () => {
    const { container, errors } = await mountItem(base, "combobox-example")
    expect(unlabelled(container)).toEqual([])
    expect(errors).toEqual([])
  })

  it("a checkbox's aria-invalid goes once it turns false", async () => {
    const { errors } = await mountParts(base)
    const box = page.getByRole("checkbox", { name: "Checked once" })
    await expect.element(box).toHaveAttribute("aria-invalid", "true")
    await userEvent.click(page.getByRole("button", { name: "Make it valid" }))
    await expect.element(box).not.toHaveAttribute("aria-invalid")
    expect(errors).toEqual([])
  })

  it("a switch inside a drawer is pressed by a click", async () => {
    const { errors } = await mountParts(base)
    await userEvent.click(
      page.getByRole("button", { name: "Drawer", exact: true })
    )
    const control = page.getByRole("switch", { name: "In the drawer" })
    await expect.element(control).toHaveAttribute("aria-checked", "false")
    await userEvent.click(control)
    await settle()
    await expect.element(control).toHaveAttribute("aria-checked", "true")
    // Closed again, so its modal holds none of the next page.
    await userEvent.keyboard("{Escape}")
    await expect.element(control).not.toBeInTheDocument()
    expect(errors).toEqual([])
  })
})

describe("uisdk", () => {
  it("a toggle group that is not deselectable keeps its one pressed item", async () => {
    const { errors } = await mountParts("uisdk")
    const item = page.getByRole("button", { name: "A", exact: true })
    await expect.element(item).toHaveAttribute("aria-pressed", "true")
    await userEvent.click(item)
    await settle()
    await expect.element(item).toHaveAttribute("aria-pressed", "true")
    expect(errors).toEqual([])
  })

  it("carousel-example's carousels are named", async () => {
    const { errors } = await mountItem("uisdk", "carousel-example")
    // ui-sdk checks a carousel's name once it has settled.
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(warnings.filter((each) => /no accessible name/.test(each))).toEqual(
      []
    )
    expect(errors).toEqual([])
  })
})
