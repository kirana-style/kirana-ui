/**
 * What a part draws for what it is given, on Ark UI: a page's link with an `href` is a link and
 * without one a button, drawn the same; a slider draws a thumb for each value of a list and one for
 * one number; a switch is read as a switch, where Ark UI's own input is a checkbox.
 */
import { describe, expect, it } from "vite-plus/test"
import { page } from "vite-plus/test/browser"

import * as arkPagination from "@workspace/registry/bases/solid-ark/ui/pagination.tsx"
import { Slider } from "@workspace/registry/bases/solid-ark/ui/slider.tsx"
import { Switch } from "@workspace/registry/bases/solid-ark/ui/switch.tsx"

import { mountItem, mountView } from "./page"

/** The `for` of each label in `container` that names no input. */
function unlabelled(container: HTMLElement) {
  const labels = [...container.querySelectorAll<HTMLLabelElement>("label[for]")]
  expect(labels.length).toBeGreaterThan(0)
  return labels
    .filter((label) => label.control?.localName !== "input")
    .map((label) => label.htmlFor)
}

const {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} = arkPagination

describe("ark", () => {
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
    // Drawn as the link: the same classes.
    expect(button!.className).toBe(link!.className)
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

  it("a switch is read as a switch", async () => {
    const { errors } = await mountView(() => (
      <>
        <Switch id="airplane" />
        <label for="airplane">Airplane mode</label>
      </>
    ))
    await expect
      .element(page.getByRole("switch", { name: "Airplane mode" }))
      .toBeInTheDocument()
    expect(errors).toEqual([])
  })

  it("combobox-example's labels name their inputs", async () => {
    const { container, errors } = await mountItem("ark", "combobox-example")
    expect(unlabelled(container)).toEqual([])
    expect(errors).toEqual([])
  })
})
