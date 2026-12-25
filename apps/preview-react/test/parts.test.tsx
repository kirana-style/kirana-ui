/**
 * What a part draws for what it is given, on every base: a page's link with an `href` is a link and
 * without one a button, drawn the same and reached by the keyboard; a slider draws a thumb for each
 * value of a list and one for one number.
 */
import type { ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { describe, expect, it, onTestFinished } from "vite-plus/test"

import * as ariaPagination from "@workspace/registry/bases/react-aria/ui/pagination"
import * as basePagination from "@workspace/registry/bases/react-base/ui/pagination"
import * as kiranaPagination from "@workspace/registry/bases/react-kirana/ui/pagination"
import * as uisdkPagination from "@workspace/registry/bases/react-uisdk/ui/pagination"
import { Slider as AriaSlider } from "@workspace/registry/bases/react-aria/ui/slider"
import { Slider as BaseSlider } from "@workspace/registry/bases/react-base/ui/slider"
import { Slider as KiranaSlider } from "@workspace/registry/bases/react-kirana/ui/slider"
import { Slider as UisdkSlider } from "@workspace/registry/bases/react-uisdk/ui/slider"

import { act, mountItem, settle } from "./page"

/** The `for` of each label in `container` that names no input. */
function unlabelled(container: HTMLElement) {
  const labels = [...container.querySelectorAll<HTMLLabelElement>("label[for]")]
  expect(labels.length).toBeGreaterThan(0)
  return labels
    .filter((label) => label.control?.localName !== "input")
    .map((label) => label.htmlFor)
}

/** `element` on the page, unmounted when the test ends. */
async function draw(element: ReactElement) {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => root.render(element))
  await settle()
  onTestFinished(async () => {
    await act(async () => root.unmount())
    container.remove()
  })
  return container
}

const PAGINATIONS = {
  base: basePagination,
  aria: ariaPagination,
  uisdk: uisdkPagination,
  kirana: kiranaPagination,
}

describe.each(Object.keys(PAGINATIONS) as (keyof typeof PAGINATIONS)[])(
  "%s",
  (base) => {
    const {
      Pagination,
      PaginationContent,
      PaginationItem,
      PaginationLink,
      PaginationNext,
      PaginationPrevious,
    } = PAGINATIONS[base]

    it("a page's link without an href is a button, with one a link", async () => {
      const container = await draw(
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink isActive>1</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#two">2</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink>3</PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )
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
      expect(link).toHaveAttribute("href", "#two")
      expect(link).not.toHaveAttribute("aria-current")
      // Drawn as the link: the same classes.
      expect(button!.className).toBe(link!.className)
      current!.focus()
      expect(document.activeElement).toBe(current)
    })
  }
)

const SLIDERS = {
  base: BaseSlider,
  aria: AriaSlider,
  uisdk: UisdkSlider,
  kirana: KiranaSlider,
}

describe.each(Object.keys(SLIDERS) as (keyof typeof SLIDERS)[])(
  "%s",
  (base) => {
    const Slider = SLIDERS[base] as typeof BaseSlider
    const thumbs = (container: HTMLElement) =>
      container.querySelectorAll('[data-slot="slider-thumb"]').length

    it("a slider draws one thumb for one number", async () => {
      expect(thumbs(await draw(<Slider defaultValue={50} />))).toBe(1)
      expect(thumbs(await draw(<Slider value={30} />))).toBe(1)
    })

    it("a slider draws a thumb for each value of a list", async () => {
      expect(thumbs(await draw(<Slider defaultValue={[50]} />))).toBe(1)
      expect(thumbs(await draw(<Slider defaultValue={[25, 50]} />))).toBe(2)
      expect(thumbs(await draw(<Slider value={[10, 20, 70]} />))).toBe(3)
    })
  }
)

describe.each(["base", "aria", "uisdk", "kirana"])("%s", (base) => {
  it("combobox-example's labels name their inputs", async () => {
    const { container, errors } = await mountItem(base, "combobox-example")
    expect(unlabelled(container)).toEqual([])
    expect(errors).toEqual([])
  })
})
