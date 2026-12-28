/**
 * The long lists on Kirana Primitives, each drawing only the rows in view with TanStack Virtual: the
 * keys reach rows that are not drawn, a list opens on its chosen row each time, a transcript keeps
 * to its end when the font changes, and far fewer rows are in the page than the list holds.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { mountItem, settle } from "./page"

const highlighted = () =>
  document.querySelector<HTMLElement>('[role="option"][data-highlighted]')
const options = () => document.querySelectorAll('[role="option"]').length

/**
 * The highlighted row's text and its place among all the rows. The text is trimmed: a row's markup
 * keeps a space between its text and its check mark.
 */
const place = () => {
  const row = highlighted()
  return row
    ? `${row.textContent?.trim()} ${row.getAttribute("aria-posinset")}/${row.getAttribute("aria-setsize")}`
    : null
}

async function press(key: string, times = 1) {
  for (let index = 0; index < times; index++)
    await userEvent.keyboard(`{${key}}`)
}

/**
 * The arrow pressed again and again, each press a task of its own: faster than the page draws, as a
 * held key is while the page is busy, so the keys go past the last row drawn.
 */
async function pressFast(times: number) {
  const input = document.querySelector('[role="combobox"]')!
  for (let index = 0; index < times; index++) {
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        cancelable: true,
      })
    )
    // Not a timer, which waits 4 ms once a few are nested: time enough for the page to draw.
    await new Promise((resolve) => {
      const { port1, port2 } = new MessageChannel()
      port1.onmessage = resolve
      port2.postMessage(null)
    })
  }
}

describe("kirana", () => {
  it("a combobox of ten thousand reaches every row and reopens on the chosen one", async () => {
    const { errors } = await mountItem("kirana", "combobox-virtualized")
    const input = page.getByRole("combobox")
    await userEvent.click(input)
    await press("ArrowDown", 30)
    await expect.poll(place).toBe("Item 30 30/10000")
    expect(options()).toBeLessThan(60)

    await press("Enter")
    await expect.element(input).toHaveValue("Item 30")
    // Twice: each opening starts at the chosen row, not where the last one left off.
    for (let opening = 0; opening < 2; opening++) {
      await press("ArrowDown")
      await expect.poll(place).toBe("Item 30 30/10000")
      await press("Escape")
    }

    await userEvent.fill(input, "zzz")
    await expect.element(page.getByText("No items found.")).toBeVisible()
    expect(errors).toEqual([])
  })

  it.each([
    ["combobox-virtualized", 60, "Item 60 60/10000"],
    ["command-virtualized", 59, "Terminal: Duplicate 60 60/5000"],
  ])(
    "%s loses no key pressed before its rows are drawn",
    async (item, times, last) => {
      const { errors } = await mountItem("kirana", item)
      await userEvent.click(page.getByRole("combobox"))
      await expect.poll(options).toBeGreaterThan(0)
      await pressFast(times)
      await expect.poll(place).toBe(last)
      expect(errors).toEqual([])
    }
  )

  it("a select of five thousand opens on its chosen row and reaches both ends", async () => {
    const { errors } = await mountItem("kirana", "select-virtualized")
    const trigger = page.getByRole("combobox")
    for (let opening = 0; opening < 2; opening++) {
      await userEvent.click(trigger)
      await expect.poll(place).toBe("Item 4000 4000/5000")
      await press("Escape")
    }
    await userEvent.click(trigger)
    await press("End")
    await expect.poll(place).toBe("Item 5000 5000/5000")
    await press("Home")
    await expect.poll(place).toBe("Item 1 1/5000")
    expect(options()).toBeLessThan(60)
    await press("Escape")
    expect(errors).toEqual([])
  })

  // A filter that moves the rows it keeps: the arrows still go one place at a time.
  it("a combobox's filter moves the rows it keeps, and the arrows follow", async () => {
    const { errors } = await mountItem("kirana", "combobox-virtualized")
    const input = page.getByRole("combobox")
    await userEvent.click(input)
    await userEvent.fill(input, "Item 1")
    await press("ArrowDown", 3)
    await expect.poll(place).toBe("Item 11 3/1112")
    await press("Enter")
    await expect.element(input).toHaveValue("Item 11")
    // The value chosen is the row's own, not the one its place first held: the list, every row
    // in it again, reopens on it.
    await press("ArrowDown")
    await expect.poll(place).toBe("Item 11 11/10000")
    expect(errors).toEqual([])
  })

  it("a command palette of five thousand runs a command the arrows reached", async () => {
    const { errors } = await mountItem("kirana", "command-virtualized")
    await userEvent.click(page.getByRole("combobox"))
    // The first command is highlighted as the input takes focus, as a command menu's is.
    await expect.poll(place).toBe("File: Open 1 1/5000")
    await press("ArrowDown", 19)
    await expect.poll(place).toBe("Edit: Duplicate 20 20/5000")
    await press("Enter")
    await expect
      .element(page.getByText('Ran "Edit: Duplicate 20".'))
      .toBeVisible()
    expect(options()).toBeLessThan(60)
    expect(errors).toEqual([])
  })

  it("a command palette's search moves the commands it keeps, and the arrows follow", async () => {
    const { errors } = await mountItem("kirana", "command-virtualized")
    await userEvent.fill(page.getByRole("combobox"), "1")
    await expect.poll(place).toBe("File: Open 1 1/2084")
    await press("ArrowDown")
    await expect.poll(place).toBe("Go: Close 10 2/2084")
    expect(errors).toEqual([])
  })

  it("a table of ten thousand draws its last rows under a header that stays", async () => {
    const { container, errors } = await mountItem(
      "kirana",
      "data-table-virtualized"
    )
    const scroller = container.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    )!
    const rows = () =>
      container.querySelectorAll('tbody [data-slot="table-row"]')
    expect(rows().length).toBeLessThan(60)
    scroller.scrollTo({ top: scroller.scrollHeight })
    await expect
      .poll(() => rows()[rows().length - 1]?.textContent)
      .toContain("silas10000@example.com")
    const header = container.querySelector("thead")!.getBoundingClientRect()
    expect(
      Math.abs(header.top - scroller.getBoundingClientRect().top)
    ).toBeLessThan(1)
    expect(errors).toEqual([])
  })

  it("a transcript of ten thousand opens at its end and follows a reply", async () => {
    const { container, errors } = await mountItem(
      "kirana",
      "message-scroller-virtualized"
    )
    const viewport = container.querySelector<HTMLElement>(
      '[data-slot="message-scroller-viewport"]'
    )!
    const fromEnd = () =>
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
    await expect.poll(fromEnd).toBeLessThan(2)
    expect(viewport.querySelectorAll("[data-index]").length).toBeLessThan(60)

    await userEvent.click(page.getByRole("button", { name: "Add a reply" }))
    await expect
      .poll(
        () => viewport.querySelector('[data-index="10001"]')?.textContent ?? ""
      )
      .not.toBe("")
    await expect.poll(fromEnd).toBeLessThan(2)
    expect(errors).toEqual([])
  })

  it("a transcript at its end stays there when the font changes, and follows a reply", async () => {
    const { container, errors } = await mountItem(
      "kirana",
      "message-scroller-virtualized"
    )
    const viewport = container.querySelector<HTMLElement>(
      '[data-slot="message-scroller-viewport"]'
    )!
    const fromEnd = () =>
      viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight
    const drawn = (index: number) =>
      viewport.querySelector(`[data-index="${index}"]`)?.textContent ?? ""
    await expect.poll(() => drawn(9_999)).not.toBe("")
    await settle()
    await expect.poll(fromEnd).toBeLessThan(2)

    // Another font, as a web font arriving late brings: every row drawn is measured again, and the
    // header takes a second line, so the viewport is shorter than it was.
    const height = viewport.clientHeight
    container.style.fontFamily = "monospace"
    await expect.poll(() => viewport.clientHeight).toBeLessThan(height)
    await settle()
    await expect.poll(fromEnd).toBeLessThan(2)

    await userEvent.click(page.getByRole("button", { name: "Add a reply" }))
    await expect.poll(() => drawn(10_001)).not.toBe("")
    await expect.poll(fromEnd).toBeLessThan(2)
    expect(errors).toEqual([])
  })
})
