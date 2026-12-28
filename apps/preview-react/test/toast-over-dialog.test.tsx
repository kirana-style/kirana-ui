/**
 * A toast shown over an open modal dialog takes a press, and the press leaves the dialog open.
 * ui-sdk draws its dialogs in the browser's top layer, over anything a `z-index` can raise, so its
 * bases' Sonner toaster is in it too.
 */
import { act } from "react"
import { createRoot } from "react-dom/client"
import { expect, it, onTestFinished } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { pressToastOverDialog } from "@workspace/vite-config/browser-page"

import DialogDemo from "@workspace/registry/bases/react-uisdk/examples/dialog-demo"

import { mountItem } from "./page"

it("on uisdk, a toast over an open dialog takes a press", async () => {
  const demo = await mountItem("uisdk", "sonner-demo")
  // Without the toaster `mountItem` draws beside an item: the page has one.
  const dialog = document.createElement("div")
  document.body.append(dialog)
  const root = createRoot(dialog)
  await act(async () => root.render(<DialogDemo />))
  onTestFinished(async () => {
    await act(async () => root.unmount())
    dialog.remove()
  })
  const reached = await pressToastOverDialog({
    demo: demo.container,
    dialog,
    click: (element) => userEvent.click(element),
    until: (condition) => expect.poll(condition).toBe(true),
  })
  expect(reached).toEqual({ reached: "button", dialogOpen: true })
  expect(demo.errors).toEqual([])
})
