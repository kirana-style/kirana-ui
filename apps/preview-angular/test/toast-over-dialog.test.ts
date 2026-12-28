/**
 * A toast shown over an open modal dialog takes a press, and the press leaves the dialog open.
 * ui-sdk draws its dialogs in the browser's top layer, over anything a `z-index` can raise, so its
 * bases' Sonner toaster is in it too.
 */
import { expect, it } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { pressToastOverDialog } from "@workspace/vite-config/browser-page"

import DialogDemo from "@workspace/registry/bases/angular-uisdk/examples/dialog-demo"

import { mountComponent, mountItem } from "./page"

it("on uisdk, a toast over an open dialog takes a press", async () => {
  const demo = await mountItem("uisdk", "sonner-demo")
  // Without the toaster `mountItem` draws beside an item: the page has one.
  const dialog = await mountComponent(DialogDemo)
  const reached = await pressToastOverDialog({
    demo: demo.container,
    dialog: dialog.container,
    click: (element) => userEvent.click(element),
    until: (condition) => expect.poll(condition).toBe(true),
  })
  expect(reached).toEqual({ reached: "button", dialogOpen: true })
  expect([...demo.errors, ...dialog.errors]).toEqual([])
})
