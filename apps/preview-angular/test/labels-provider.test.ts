/**
 * The labels provider translates the words a component writes itself, and a part's own input wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one (`kuiLabelsProvider` in a template, `provideLabels` in a component's `providers`), and
 * its `closeLabel` when it is given one. The content draws itself in the body, and still reads the
 * provider around the place it is written. On Kirana Primitives, the words the primitive writes
 * itself follow the provider too, and so do a command's words and a questionnaire's progress and
 * errors on every base.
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
  kind:
    | "plain"
    | "provided"
    | "own"
    | "nested"
    | "providers"
    | "words"
    | "wordsProvided"
    | "wordsOwn"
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

  it("calls them what the page writes or binds, over the provider's", async () => {
    await drawWords("carouselOwn")
    await expect
      .poll(roleDescriptions)
      .toEqual(["galerie", "vue", "diapositive"])
  })

  it("calls and names the colour area's thumb from the provider", async () => {
    await drawWords("colorPicker")
    const thumb = '[data-slot="color-picker-area-thumb"]'
    await expect
      .poll(() => attributes(thumb, "aria-roledescription"))
      .toEqual(["curseur 2D"])
    expect(attributes(thumb)).toEqual(["Couleur"])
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

  it("follows a name the page binds, over the provider's", async () => {
    await drawWords("scrollerBound")
    await expect.poll(viewportName).toBe("Unterhaltung")
    document.querySelector("button")?.click()
    await expect.poll(viewportName).toBe("Verlauf")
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

/** What the open command dialog's title and description say, and what its list is named. */
function commandWords() {
  const text = (slot: string) =>
    document.querySelector(`[data-slot="${slot}"]`)?.textContent?.trim()
  return {
    title: text("dialog-title"),
    description: text("dialog-description"),
    list: document
      .querySelector('[data-slot="command-list"]')
      ?.getAttribute("aria-label"),
  }
}

/** What the questionnaire's progress says and is named, and each item's error. */
function questionnaireWords() {
  const progress = document.querySelector(
    '[data-slot="questionnaire-progress"]'
  )
  return {
    progress: progress?.textContent?.trim(),
    progressLabel: progress?.getAttribute("aria-label"),
    progressValue: progress?.getAttribute("aria-valuetext"),
    errors: [
      ...document.querySelectorAll('[data-slot="questionnaire-error"]'),
    ].map((error) => error.textContent?.trim()),
  }
}

describe.each(Object.keys(DIALOGS) as Base[])(
  "%s's command and questionnaire",
  (base) => {
    it("write their words in English without a provider", async () => {
      await draw(base, "words")
      await expect.poll(commandWords).toEqual({
        title: "Command Palette",
        description: "Search for a command to run...",
        list: "Suggestions",
      })
      await expect.poll(questionnaireWords).toEqual({
        progress: "Question 1 of 2",
        progressLabel: "Questionnaire progress",
        progressValue: "Question 1 of 2",
        errors: [
          "Choose an answer to continue.",
          "Choose an answer or skip this question.",
        ],
      })
    })

    it("write them from the provider", async () => {
      await draw(base, "wordsProvided")
      await expect.poll(commandWords).toEqual({
        title: "Palette de commandes",
        description: "Cherchez une commande à lancer…",
        list: "Suggestions de commandes",
      })
      await expect.poll(questionnaireWords).toEqual({
        progress: "Question 1 sur 2",
        progressLabel: "Avancement",
        progressValue: "Question 1 sur 2",
        errors: [
          "Choisissez une réponse.",
          "Choisissez une réponse ou passez.",
        ],
      })
    })

    it("write their own inputs over the provider's", async () => {
      await draw(base, "wordsOwn")
      await expect.poll(commandWords).toEqual({
        title: "Befehle",
        description: "Suchen Sie einen Befehl",
        list: "Vorschläge",
      })
      await expect.poll(questionnaireWords).toEqual({
        progress: "Question 1 sur 2",
        progressLabel: "Fortschritt",
        progressValue: "Frage 1 von 2",
        errors: [
          "Choisissez une réponse.",
          "Choisissez une réponse ou passez.",
        ],
      })
    })
  }
)
