/**
 * A toast shown over an open modal dialog takes a press, and the press leaves the dialog open.
 * ui-sdk draws its dialogs in the browser's top layer, over anything a `z-index` can raise, so its
 * bases' Sonner toaster is in it too.
 */
import { mount, unmount } from "svelte"
import { expect, it, onTestFinished } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { pressToastOverDialog } from "@workspace/vite-config/browser-page"
import { Toaster } from "@workspace/registry/bases/svelte-uisdk/ui/sonner"

import { mountItem } from "./page"

it("on uisdk, a toast over an open dialog takes a press", async () => {
  const toaster = mount(Toaster, {
    target: document.body,
    props: { position: "top-center" },
  })
  onTestFinished(() => unmount(toaster))
  const demo = await mountItem("uisdk", "sonner-demo")
  const dialog = await mountItem("uisdk", "dialog-demo")
  const reached = await pressToastOverDialog({
    demo: demo.container,
    dialog: dialog.container,
    click: (element) => userEvent.click(element),
    until: (condition) => expect.poll(condition).toBe(true),
  })
  expect(reached).toEqual({ reached: "button", dialogOpen: true })
  expect([...demo.errors, ...dialog.errors]).toEqual([])
})
