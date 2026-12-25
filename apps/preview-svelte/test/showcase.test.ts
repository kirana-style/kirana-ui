/**
 * The home page's showcase, mounted as its page mounts it, and its chat, Message Scroller's demo:
 * each press of send writes the next question and its reply into the scroller, the question stays
 * in view while the reply is written under it, the scroller's button goes to the reply's end, and
 * Reset brings the empty state back.
 */
import { mount, unmount } from "svelte"
import { expect, it, onTestFinished } from "vite-plus/test"
import { userEvent } from "vite-plus/test/browser"

import { watchPage } from "@workspace/vite-config/browser-page"

import Showcase from "../src/Showcase.svelte"
import Host from "./Host.svelte"
import { settle } from "./page"

/** The scripted conversation waits a second before each reply, which streams for a few more. */
const REPLY = { timeout: 15_000 }
/**
 * What the page's watcher records for a press of the chat's send, which submits the chat's form:
 * the one submission it may record here.
 */
const SENT = /^a form was submitted by <button\b[^>]*> "Send"$/

/** The showcase on the page in the preview's contexts, unmounted when the test ends. */
async function mountShowcase() {
  const watch = watchPage()
  const container = document.createElement("div")
  document.body.append(container)
  let app: ReturnType<typeof mount> | undefined
  try {
    app = mount(Host, { target: container, props: { item: Showcase } })
  } catch (error) {
    watch.errors.push(String(error))
  }
  await settle()
  await settle()
  onTestFinished(async () => {
    if (app) await unmount(app)
    container.remove()
    watch.stop()
  })
  return { container, errors: watch.errors }
}

it("the showcase's chat sends its conversation into the message scroller", async () => {
  const { container, errors } = await mountShowcase()
  const chat = () =>
    [...container.querySelectorAll<HTMLElement>('[data-slot="card"]')].find(
      (card) => card.textContent?.includes("New Chat")
    )
  await expect.poll(chat).toBeTruthy()
  const card = chat()!
  const viewport = () =>
    card.querySelector<HTMLElement>('[data-slot="message-scroller-viewport"]')
  const items = () =>
    card.querySelectorAll<HTMLElement>('[data-slot="message-scroller-item"]')
  /** Whether `element` lies within the scroller's viewport. */
  const inView = (element: Element | undefined) => {
    const view = viewport()?.getBoundingClientRect()
    if (!element || !view) return false
    const own = element.getBoundingClientRect()
    return own.top >= view.top - 1 && own.bottom <= view.bottom + 1
  }
  /** Whether the viewport is scrolled to its end. */
  const atEnd = () => {
    const scroller = viewport()
    return scroller
      ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
      : false
  }
  const button = () =>
    card.querySelector<HTMLElement>('[data-slot="message-scroller-button"]')
  /** The button is active as React writes it (`"true"`) or as the primitive does (present). */
  const buttonActive = () =>
    ["", "true"].includes(button()?.getAttribute("data-active") ?? "x")
  const send = card.querySelector<HTMLButtonElement>('button[type="submit"]')!

  // At rest the empty state, and no scroller.
  expect(card.querySelector('[data-slot="empty"]')).not.toBeNull()
  expect(viewport()).toBeNull()

  for (let turn = 1; turn <= 3; turn++) {
    await userEvent.click(send)
    // The question and its reply, written to the end.
    await expect.poll(() => items().length, REPLY).toBe(turn * 2)
    await expect.poll(() => send.disabled, REPLY).toBe(false)
    expect(card.querySelector('[data-slot="empty"]')).toBeNull()
    // The question is held in view, and what the reply wrote past the view is the button's.
    expect(inView(items()[turn * 2 - 2])).toBe(true)
    await expect.poll(() => atEnd() || buttonActive()).toBe(true)
  }

  // The third reply runs past the view: the button goes to its end.
  await expect.poll(buttonActive).toBe(true)
  await userEvent.click(button()!)
  await expect.poll(atEnd).toBe(true)
  await expect.poll(() => inView(items()[items().length - 1])).toBe(true)

  await userEvent.click(
    card.querySelector<HTMLElement>('[aria-label="Reset conversation"]')!
  )
  await expect
    .poll(() => card.querySelector('[data-slot="empty"]'))
    .not.toBeNull()
  expect(errors.filter((error) => !SENT.test(error))).toEqual([])
  expect(errors.filter((error) => SENT.test(error))).toHaveLength(3)
})
