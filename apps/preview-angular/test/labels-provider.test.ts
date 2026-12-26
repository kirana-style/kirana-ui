/**
 * The labels provider translates the words a component writes itself, and a part's own input wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one (`kuiLabelsProvider` in a template, `provideLabels` in a component's `providers`), and
 * its `closeLabel` when it is given one. The content draws itself in the body, and still reads the
 * provider around the place it is written. On Kirana Primitives, the words the primitive writes
 * itself follow the provider too.
 */
import { describe, expect, it } from "vite-plus/test"

import type WORDS from "./labels/words"
import { mountComponent } from "./page"

/** Each base's dialogs (`labels/template.ts`, with its own parts). */
const DIALOGS = {
  ng: () => import("./labels/ng"),
  uisdk: () => import("./labels/uisdk"),
  kirana: () => import("./labels/kirana"),
}

type Base = keyof typeof DIALOGS

/** `base`'s dialog of that kind open on the page. */
async function draw(
  base: Base,
  kind: "plain" | "provided" | "own" | "nested" | "providers"
) {
  const { default: dialogs } = await DIALOGS[base]()
  const { errors } = await mountComponent(dialogs[kind])
  expect(errors).toEqual([])
}

/** The open dialog's close button's name: its hidden text, which its icon adds nothing to. */
function closeName() {
  const buttons = document.querySelectorAll<HTMLElement>(
    '[data-slot="dialog-content"] [data-slot="dialog-close"]'
  )
  expect(buttons).toHaveLength(1)
  return buttons[0]?.textContent?.trim()
}

describe.each(Object.keys(DIALOGS) as Base[])("%s", (base) => {
  it("names the close button in English without a provider", async () => {
    await draw(base, "plain")
    await expect.poll(closeName).toBe("Close")
  })

  it("names it from the provider", async () => {
    await draw(base, "provided")
    await expect.poll(closeName).toBe("Fermer")
  })

  it("names it from its own input over the provider's", async () => {
    await draw(base, "own")
    await expect.poll(closeName).toBe("Schließen")
  })

  it("keeps an outer provider's strings an inner one does not name", async () => {
    await draw(base, "nested")
    await expect.poll(closeName).toBe("Fermer")
  })

  it("names it from provideLabels in a component's providers", async () => {
    await draw(base, "providers")
    await expect.poll(closeName).toBe("Zamknij")
  })
})

/** The Kirana Primitives base's parts whose words the primitive writes (`labels/words.ts`). */
async function drawWords(kind: keyof typeof WORDS) {
  const { default: words } = await import("./labels/words")
  const { errors } = await mountComponent(words[kind])
  expect(errors).toEqual([])
}

/** An attribute of what `selector` finds, in order. */
function attributes(selector: string, name = "aria-label") {
  return [...document.querySelectorAll(selector)].map((element) =>
    element.getAttribute(name)
  )
}

/** What a screen reader calls the carousel, then each of its slides. */
function roleDescriptions() {
  return [
    ...attributes('[data-slot="carousel"]', "aria-roledescription"),
    ...attributes('[data-slot="carousel-item"]', "aria-roledescription"),
  ]
}

function viewportName() {
  const viewport = document.querySelector(
    '[data-slot="message-scroller-viewport"]'
  )
  expect(viewport?.getAttribute("role")).toBe("region")
  return viewport?.getAttribute("aria-label")
}

describe("kirana's words the primitive writes", () => {
  it("calls the carousel and its slides in English without a provider", async () => {
    await drawWords("carousel")
    await expect.poll(roleDescriptions).toEqual(["carousel", "slide", "slide"])
  })

  it("calls them from the provider", async () => {
    await drawWords("carouselProvided")
    await expect
      .poll(roleDescriptions)
      .toEqual(["carrousel", "diapositive", "diapositive"])
  })

  it("names the scroller's viewport in English without a provider", async () => {
    await drawWords("scroller")
    await expect.poll(viewportName).toBe("Messages")
  })

  it("names it from the provider", async () => {
    await drawWords("scrollerProvided")
    await expect.poll(viewportName).toBe("Nachrichten")
  })

  it("names it from its own aria-label over the provider's", async () => {
    await drawWords("scrollerOwn")
    await expect.poll(viewportName).toBe("Unterhaltung")
  })

  it("names each star from the provider", async () => {
    await drawWords("rating")
    await expect
      .poll(() => attributes('[data-slot="rating-item"]'))
      .toEqual(["1 sur 2", "2 sur 2"])
  })

  it("names a tag's remove button and edit input from the provider", async () => {
    await drawWords("tags")
    await expect
      .poll(() => attributes('[data-slot="tags-input-item-remove"]'))
      .toEqual(["Retirer rouge"])
    expect(attributes('[data-slot="tags-input-item-input"]')).toEqual([
      "Modifier rouge",
    ])
  })

  it("names a file's remove button from the root's own labels over the provider's", async () => {
    await drawWords("fileUpload")
    await expect
      .poll(() => attributes('[data-slot="file-upload-item-remove"]'))
      .toEqual(["Supprimer photo.png"])
  })
})
