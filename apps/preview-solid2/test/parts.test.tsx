/**
 * What a part draws for what it is given, on ui-sdk and on Kirana Primitives (Solid 2): a page's
 * link with an `href` is a link and without one a button, drawn the same, which keeps its element
 * (and its focus) when the caller's props change; a slider draws a thumb for each value of a list
 * and one for one number; a carousel given a label warns of no missing name.
 */
import { createSignal } from "solid-js"
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import * as kiranaPagination from "@workspace/registry/bases/solid-kirana/ui/pagination.tsx"
import { Slider as KiranaSlider } from "@workspace/registry/bases/solid-kirana/ui/slider.tsx"
import * as uisdkPagination from "@workspace/registry/bases/solid-uisdk/ui/pagination.tsx"
import { Slider as UisdkSlider } from "@workspace/registry/bases/solid-uisdk/ui/slider.tsx"

import { mountItem, mountView, settle } from "./page"

/** The `for` of each label in `container` that names no input. */
function unlabelled(container: HTMLElement) {
  const labels = [...container.querySelectorAll<HTMLLabelElement>("label[for]")]
  expect(labels.length).toBeGreaterThan(0)
  return labels
    .filter((label) => label.control?.localName !== "input")
    .map((label) => label.htmlFor)
}

const BASES = {
  uisdk: { ...uisdkPagination, Slider: UisdkSlider },
  kirana: { ...kiranaPagination, Slider: KiranaSlider },
}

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

for (const [base, parts] of Object.entries(BASES)) {
  const {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
    Slider,
  } = parts
  describe(base, () => {
    it("a page's link without an href is a button, with one a link", async () => {
      const { container, errors } = await mountView(() => (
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
      ))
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
      // Drawn as the link: the same classes, and a native button, which needs no role of its own.
      expect(button!.className).toBe(link!.className)
      expect(button).not.toHaveAttribute("role")
      expect(errors).toEqual([])
    })

    it("a pressed page's link keeps its element and its focus", async () => {
      const [current, setCurrent] = createSignal(1)
      let presses = 0
      const { container, errors } = await mountView(() => (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationLink
                isActive={current() === 1}
                onClick={() => setCurrent(1)}
              >
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationLink
                isActive={current() === 2}
                onClick={() => {
                  presses += 1
                  setCurrent(2)
                }}
              >
                2
              </PaginationLink>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      ))
      const second = () =>
        container.querySelectorAll<HTMLElement>(
          '[data-slot="pagination-link"]'
        )[1]!
      const before = second()
      await userEvent.click(page.getByRole("button", { name: "2" }))
      await settle()
      expect(second()).toBe(before)
      expect(second()).toHaveAttribute("aria-current", "page")
      expect(document.activeElement).toBe(before)
      // Enter presses it once: a native button is not pressed again by the part.
      await userEvent.keyboard("{Enter}")
      await settle()
      expect(presses).toBe(2)
      expect(second()).toBe(before)
      expect(
        warnings.filter((each) => /RUN_WITH_ANCESTOR_OWNER/.test(each))
      ).toEqual([])
      expect(errors).toEqual([])
    })

    it("a slider draws one thumb for one number and one for each value of a list", async () => {
      const { container } = await mountView(() => (
        <>
          <div data-testid="one-number">
            <Slider defaultValue={50} />
          </div>
          <div data-testid="a-list">
            <Slider defaultValue={[25, 50]} />
          </div>
        </>
      ))
      const thumbs = (testId: string) =>
        container.querySelectorAll(
          `[data-testid="${testId}"] [data-slot="slider-thumb"]`
        ).length
      expect(thumbs("one-number")).toBe(1)
      expect(thumbs("a-list")).toBe(2)
    })

    it("combobox-example's labels name their inputs", async () => {
      const { container, errors } = await mountItem(
        base as keyof typeof BASES,
        "combobox-example"
      )
      expect(unlabelled(container)).toEqual([])
      expect(errors).toEqual([])
    })

    it("carousel-example's carousels are named", async () => {
      const { errors } = await mountItem(
        base as keyof typeof BASES,
        "carousel-example"
      )
      // ui-sdk checks a carousel's name once it has settled.
      await new Promise((resolve) => setTimeout(resolve, 50))
      expect(
        warnings.filter((each) => /no accessible name/.test(each))
      ).toEqual([])
      expect(errors).toEqual([])
    })
  })
}
