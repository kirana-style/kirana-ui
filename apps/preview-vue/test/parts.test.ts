/**
 * What a part draws for what it is given, on every base: a page's link with an `href` is a link and
 * without one a button, drawn the same and reached by the keyboard; a slider draws a thumb for each
 * value of a list and one for one number; a switch is read as a switch; a menu's arrow keys go round
 * from its first item to its last, as Base UI's do; a card's parts, a skeleton and an avatar take
 * the slot their caller names, as React's do (ui-sdk's avatar writes its own, which the registry's
 * part replaces with the caller's). And a root that renders no element of its own is given no
 * attribute it would have to drop: neither Vue nor ui-sdk warns of one.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"
import { h } from "vue"
import type { Component } from "vue"

import Parts from "./Parts.vue"
import { mountComponent, mountItem } from "./page"

const PARTS = ["pagination", "slider"]

const modules = {
  ark: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/vue-ark/ui/*/index.ts"
  ),
  reka: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/vue-reka/ui/*/index.ts"
  ),
  uisdk: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/vue-uisdk/ui/*/index.ts"
  ),
  kirana: import.meta.glob<Record<string, unknown>>(
    "../../../registry/bases/vue-kirana/ui/*/index.ts"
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

/** One base's parts for the fixture (or of the components named), by their export names. */
async function partsOf(base: Base, components = PARTS) {
  const loaded = await Promise.all(
    components.map((part) =>
      modules[base][
        `../../../registry/bases/vue-${base}/ui/${part}/index.ts`
      ]!()
    )
  )
  return Object.assign({}, ...loaded) as Record<string, unknown>
}

/** A card's parts, the skeleton and the avatar, by their export names, with the slot each names. */
const SLOTS: Record<string, string> = {
  Card: "card",
  CardHeader: "card-header",
  CardTitle: "card-title",
  CardDescription: "card-description",
  CardAction: "card-action",
  CardContent: "card-content",
  CardFooter: "card-footer",
  Skeleton: "skeleton",
  Avatar: "avatar",
}

/** The pages whose roots render no element: a dialog's, a drawer's, a menu's, a select's. */
const ROOTS = [
  "alert-dialog-example",
  "context-menu-example",
  "dialog-example",
  "drawer-example",
  "dropdown-menu-example",
  "select-example",
  "sheet-example",
]

/** What Vue and ui-sdk say of an attribute a root that renders no element drops. */
const DROPPED = /Extraneous non-props attributes|renders no element/

describe.each(Object.keys(modules) as Base[])("%s", (base) => {
  it("draws a page's link and a slider for what each is given", async () => {
    const { container, errors } = await mountComponent(Parts, {
      ui: await partsOf(base),
    })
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
    expect(errors).toEqual([])
  })

  it("a card's parts, a skeleton and an avatar take the slot their caller names", async () => {
    const ui = (await partsOf(base, ["card", "skeleton", "avatar"])) as Record<
      string,
      Component
    >
    const names = Object.keys(SLOTS)
    const { container, errors } = await mountComponent({
      render: () =>
        names.flatMap((name) => [
          h(ui[name]!, null, () => name),
          h(ui[name]!, { "data-slot": `named-${SLOTS[name]}` }, () => name),
        ]),
    })
    const slots = [...container.querySelectorAll("[data-slot]")].map(
      (element) => element.getAttribute("data-slot")
    )
    expect(slots).toEqual(
      names.flatMap((name) => [SLOTS[name], `named-${SLOTS[name]}`])
    )
    expect(errors).toEqual([])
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

  // On Reka UI, whose menus go round only when told to (`loop`); its items take the focus.
  it.runIf(base === "reka")(
    "dropdown-menu-demo's arrow keys go round its items",
    async () => {
      const { errors } = await mountItem(base, "dropdown-menu-demo")
      await userEvent.click(page.getByRole("button", { name: "Open" }))
      const items = page.getByRole("menuitem")
      await expect.element(items.first()).toBeInTheDocument()
      // The first item, then one step back: round to the last.
      items.first().element().focus()
      await userEvent.keyboard("{ArrowUp}")
      await expect
        .poll(() => document.activeElement?.textContent?.trim())
        .toBe(items.last().element().textContent?.trim())
      await userEvent.keyboard("{Escape}")
      expect(errors).toEqual([])
    }
  )

  // On Ark UI, whose menus go round only when told to (`loopFocus`); the menu keeps the focus and
  // highlights its rows.
  it.runIf(base === "ark")(
    "dropdown-menu-demo's arrow keys go round its rows",
    async () => {
      const { errors } = await mountItem(base, "dropdown-menu-demo")
      await userEvent.click(page.getByRole("button", { name: "Open" }))
      const items = page.getByRole("menuitem")
      await expect.element(items.first()).toBeInTheDocument()
      const highlighted = () =>
        document
          .querySelector('[role="menuitem"][data-highlighted]')
          ?.textContent?.trim()
      // Ark UI gives the menu the focus a frame after its rows are in the page: a key pressed before
      // that is the button's.
      await expect
        .poll(() => document.activeElement?.getAttribute("role"))
        .toBe("menu")
      // The first row, then one step back: round to the last.
      await userEvent.keyboard("{Home}")
      await expect
        .poll(highlighted)
        .toBe(items.first().element().textContent?.trim())
      await userEvent.keyboard("{ArrowUp}")
      await expect
        .poll(highlighted)
        .toBe(items.last().element().textContent?.trim())
      await userEvent.keyboard("{Escape}")
      expect(errors).toEqual([])
    }
  )

  describe("a root that renders no element", () => {
    let warnings: string[] = []
    beforeEach(() => {
      warnings = []
      for (const method of ["warn", "error"] as const)
        vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
          warnings.push(args.map(String).join(" "))
        })
    })
    afterEach(() => {
      vi.restoreAllMocks()
    })

    it.each(ROOTS)("%s drops no attribute", async (item) => {
      const { errors } = await mountItem(base, item)
      expect(warnings.filter((warning) => DROPPED.test(warning))).toEqual([])
      expect(errors).toEqual([])
    })
  })
})
