/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one, and its `closeLabel` when it is given one. So are a command's title, description and
 * list, and the progress and errors the questionnaire's logic writes.
 */
import { defineComponent, h } from "vue"
import type { Component, VNodeChild } from "vue"
import { describe, expect, it } from "vite-plus/test"

import * as arkCommand from "@workspace/registry/bases/vue-ark/ui/command/index.ts"
import * as kiranaCommand from "@workspace/registry/bases/vue-kirana/ui/command/index.ts"
import * as rekaCommand from "@workspace/registry/bases/vue-reka/ui/command/index.ts"
import * as uisdkCommand from "@workspace/registry/bases/vue-uisdk/ui/command/index.ts"
import * as arkDialog from "@workspace/registry/bases/vue-ark/ui/dialog/index.ts"
import * as kiranaDialog from "@workspace/registry/bases/vue-kirana/ui/dialog/index.ts"
import * as rekaDialog from "@workspace/registry/bases/vue-reka/ui/dialog/index.ts"
import * as uisdkDialog from "@workspace/registry/bases/vue-uisdk/ui/dialog/index.ts"
import * as arkScroller from "@workspace/registry/bases/vue-ark/ui/message-scroller/index.ts"
import * as kiranaCarousel from "@workspace/registry/bases/vue-kirana/ui/carousel/index.ts"
import * as kiranaColorPicker from "@workspace/registry/bases/vue-kirana/ui/color-picker/index.ts"
import * as kiranaFileUpload from "@workspace/registry/bases/vue-kirana/ui/file-upload/index.ts"
import * as kiranaScroller from "@workspace/registry/bases/vue-kirana/ui/message-scroller/index.ts"
import { Rating as KiranaRating } from "@workspace/registry/bases/vue-kirana/ui/rating/index.ts"
import { TagsInput as KiranaTagsInput } from "@workspace/registry/bases/vue-kirana/ui/tags-input/index.ts"
import * as rekaScroller from "@workspace/registry/bases/vue-reka/ui/message-scroller/index.ts"
import * as arkQuestionnaire from "@workspace/registry/bases/vue-ark/ui/questionnaire/index.ts"
import * as kiranaQuestionnaire from "@workspace/registry/bases/vue-kirana/ui/questionnaire/index.ts"
import * as rekaQuestionnaire from "@workspace/registry/bases/vue-reka/ui/questionnaire/index.ts"
import * as uisdkQuestionnaire from "@workspace/registry/bases/vue-uisdk/ui/questionnaire/index.ts"
import * as uisdkScroller from "@workspace/registry/bases/vue-uisdk/ui/message-scroller/index.ts"
import { Toaster as KiranaToaster } from "@workspace/registry/bases/vue-kirana/ui/toast/index.ts"
import { LabelsProvider } from "@workspace/registry/lib/vue/labels-provider.ts"
import type { LabelOverrides } from "@workspace/registry/lib/vue/labels-provider.ts"

import { mountComponent, settle } from "./page"
import Host from "./Host.vue"

const DIALOGS = {
  ark: arkDialog,
  reka: rekaDialog,
  uisdk: uisdkDialog,
  kirana: kiranaDialog,
}

type Base = keyof typeof DIALOGS

/** A dialog open on `base`, its content given `closeLabel`. */
function openDialog(base: Base, closeLabel?: string): VNodeChild {
  const { Dialog, DialogContent, DialogTitle } = DIALOGS[base]
  const own = closeLabel === undefined ? {} : { closeLabel }
  return h(Dialog, { open: true }, () =>
    h(DialogContent, own, () => h(DialogTitle, null, () => "Settings"))
  )
}

/** `children` inside a provider of `labels`. */
const provided = (labels: LabelOverrides, children: () => VNodeChild) =>
  h(LabelsProvider, { labels }, children)

/** `render` on the page as `base`'s preview holds an item, unmounted when the test ends. */
async function draw(base: Base, render: () => VNodeChild) {
  const item: Component = defineComponent({ setup: () => render })
  await mountComponent(Host, { base, item })
  await settle()
}

/**
 * The open dialog's close button's name: its hidden text, which its icon adds nothing to. It is the
 * dialog's one button without an `aria-label`.
 */
function closeName() {
  const buttons = document.querySelectorAll<HTMLElement>(
    '[data-slot="dialog-content"] button:not([aria-label])'
  )
  expect(buttons).toHaveLength(1)
  return buttons[0]?.textContent?.trim()
}

describe.each(Object.keys(DIALOGS) as Base[])("%s", (base) => {
  it("names the close button in English without a provider", async () => {
    await draw(base, () => openDialog(base))
    await expect.poll(closeName).toBe("Close")
  })

  it("names it from the provider", async () => {
    await draw(base, () =>
      provided({ dialog: { close: "Fermer" } }, () => openDialog(base))
    )
    await expect.poll(closeName).toBe("Fermer")
  })

  it("names it from its own prop over the provider's", async () => {
    await draw(base, () =>
      provided({ dialog: { close: "Fermer" } }, () =>
        openDialog(base, "Schließen")
      )
    )
    await expect.poll(closeName).toBe("Schließen")
  })

  it("keeps an outer provider's strings an inner one does not name", async () => {
    await draw(base, () =>
      provided({ dialog: { close: "Fermer" } }, () =>
        provided({ sheet: { close: "Zamknij" } }, () => openDialog(base))
      )
    )
    await expect.poll(closeName).toBe("Fermer")
  })
})

/** The toasts' region's name, which Kirana Primitives' toaster gives its viewport. */
function regionName() {
  const viewport = document.querySelector('[data-slot="toast-viewport"]')
  expect(viewport).not.toBeNull()
  return viewport?.getAttribute("aria-label")
}

describe("kirana's toaster", () => {
  it("names the toasts' region in English without a provider", async () => {
    await draw("kirana", () => h(KiranaToaster))
    expect(regionName()).toBe("Notifications")
  })

  it("names it from the provider", async () => {
    await draw("kirana", () =>
      provided({ toast: { label: "Benachrichtigungen" } }, () =>
        h(KiranaToaster)
      )
    )
    expect(regionName()).toBe("Benachrichtigungen")
  })

  it("names it from its own label over the provider's", async () => {
    await draw("kirana", () =>
      provided({ toast: { label: "Benachrichtigungen" } }, () =>
        h(KiranaToaster, { label: "Notifications du site" })
      )
    )
    expect(regionName()).toBe("Notifications du site")
  })
})

/** A carousel of two slides on Kirana Primitives. */
function carousel(): VNodeChild {
  const { Carousel, CarouselContent, CarouselItem } = kiranaCarousel
  return h(Carousel, null, () =>
    h(CarouselContent, null, () => [
      h(CarouselItem, null, () => "One"),
      h(CarouselItem, null, () => "Two"),
    ])
  )
}

/** What a screen reader calls the carousel, and each of its slides. */
function roleDescriptions() {
  const root = document.querySelector('[data-slot="carousel"]')
  const slides = [...document.querySelectorAll('[data-slot="carousel-item"]')]
  expect(root).not.toBeNull()
  expect(slides).toHaveLength(2)
  return [
    root?.getAttribute("aria-roledescription"),
    ...new Set(
      slides.map((slide) => slide.getAttribute("aria-roledescription"))
    ),
  ]
}

describe("kirana's carousel", () => {
  it("calls itself and its slides in English without a provider", async () => {
    await draw("kirana", carousel)
    expect(roleDescriptions()).toEqual(["carousel", "slide"])
  })

  it("calls them from the provider", async () => {
    await draw("kirana", () =>
      provided(
        { carousel: { carousel: "carrousel", slide: "diapositive" } },
        carousel
      )
    )
    expect(roleDescriptions()).toEqual(["carrousel", "diapositive"])
  })
})

/** What a screen reader calls the colour picker's area thumb, the picker drawn inline. */
async function areaThumbKind(labels?: LabelOverrides) {
  const { ColorPicker, ColorPickerArea } = kiranaColorPicker
  const picker = () => h(ColorPicker, null, () => h(ColorPickerArea))
  await draw("kirana", () =>
    labels === undefined ? picker() : provided(labels, picker)
  )
  const thumb = document.querySelector('[data-slot="color-picker-area-thumb"]')
  expect(thumb).not.toBeNull()
  return thumb?.getAttribute("aria-roledescription")
}

describe("kirana's colour picker", () => {
  it("calls its area thumb a 2D slider without a provider", async () => {
    expect(await areaThumbKind()).toBe("2D slider")
  })

  it("calls it from the provider", async () => {
    expect(
      await areaThumbKind({ colorPicker: { areaThumb: "curseur 2D" } })
    ).toBe("curseur 2D")
  })
})

const SCROLLERS = {
  ark: arkScroller,
  reka: rekaScroller,
  uisdk: uisdkScroller,
  kirana: kiranaScroller,
}

/** A conversation of one message on `base`, its viewport given `label` as its own name. */
function scroller(base: Base, label?: string): VNodeChild {
  const {
    MessageScroller,
    MessageScrollerViewport,
    MessageScrollerContent,
    MessageScrollerItem,
  } = SCROLLERS[base]
  const own = label === undefined ? {} : { "aria-label": label }
  return h(MessageScroller, null, () =>
    h(MessageScrollerViewport, own, () =>
      h(MessageScrollerContent, null, () =>
        h(MessageScrollerItem, { messageId: "1" }, () => "Hello")
      )
    )
  )
}

function viewportName() {
  const viewport = document.querySelector(
    '[data-slot="message-scroller-viewport"]'
  )
  expect(viewport?.getAttribute("role")).toBe("region")
  return viewport?.getAttribute("aria-label")
}

describe.each(Object.keys(SCROLLERS) as Base[])(
  "%s's message scroller",
  (base) => {
    it("names its viewport in English without a provider", async () => {
      await draw(base, () => scroller(base))
      expect(viewportName()).toBe("Messages")
    })

    it("names it from the provider", async () => {
      await draw(base, () =>
        provided({ messageScroller: { label: "Nachrichten" } }, () =>
          scroller(base)
        )
      )
      expect(viewportName()).toBe("Nachrichten")
    })

    it("names it from its own aria-label over the provider's", async () => {
      await draw(base, () =>
        provided({ messageScroller: { label: "Nachrichten" } }, () =>
          scroller(base, "Unterhaltung")
        )
      )
      expect(viewportName()).toBe("Unterhaltung")
    })
  }
)

/** The names of what `selector` finds, in order. */
function names(selector: string) {
  return [...document.querySelectorAll(selector)].map((element) =>
    element.getAttribute("aria-label")
  )
}

describe("kirana's words the primitive writes for each item", () => {
  it("names each star in English without a provider", async () => {
    await draw("kirana", () => h(KiranaRating, { count: 3 }))
    expect(names('[data-slot="rating-item"]')).toEqual([
      "1 of 3",
      "2 of 3",
      "3 of 3",
    ])
  })

  it("names each star from the provider", async () => {
    await draw("kirana", () =>
      provided(
        { rating: { item: (value, count) => `${value} sur ${count}` } },
        () => h(KiranaRating, { count: 2 })
      )
    )
    expect(names('[data-slot="rating-item"]')).toEqual(["1 sur 2", "2 sur 2"])
  })

  it("names a tag's remove button and edit input from the provider", async () => {
    await draw("kirana", () =>
      provided(
        {
          tagsInput: {
            remove: (tag) => `Retirer ${tag}`,
            edit: (tag) => `Modifier ${tag}`,
          },
        },
        () => h(KiranaTagsInput, { defaultValue: ["rouge"], editable: true })
      )
    )
    expect(names('[data-slot="tags-input-item-remove"]')).toEqual([
      "Retirer rouge",
    ])
    expect(names('[data-slot="tags-input-item-input"]')).toEqual([
      "Modifier rouge",
    ])
  })

  it("keeps a root's own labels over the provider's", async () => {
    const { FileUpload, FileUploadList } = kiranaFileUpload
    await draw("kirana", () =>
      provided({ fileUpload: { remove: (file) => `Retirer ${file}` } }, () =>
        h(
          FileUpload,
          {
            labels: { remove: (file: string) => `Supprimer ${file}` },
            defaultFiles: [new File(["x"], "photo.png", { type: "image/png" })],
          },
          () => h(FileUploadList)
        )
      )
    )
    expect(names('[data-slot="file-upload-item-remove"]')).toEqual([
      "Supprimer photo.png",
    ])
  })
})

const COMMANDS = {
  ark: arkCommand,
  reka: rekaCommand,
  uisdk: uisdkCommand,
  kirana: kiranaCommand,
}

/** An open command dialog on `base`, its title, description and list given `own` words. */
function commandDialog(
  base: Base,
  own: { title?: string; description?: string; list?: string } = {}
): VNodeChild {
  const { Command, CommandDialog, CommandInput, CommandItem, CommandList } =
    COMMANDS[base]
  const { list, ...dialog } = own
  return h(CommandDialog, { open: true, ...dialog }, () =>
    h(Command, null, () => [
      h(CommandInput, { placeholder: "Type a command" }),
      h(CommandList, list === undefined ? {} : { "aria-label": list }, () =>
        h(CommandItem, { value: "calendar" }, () => "Calendar")
      ),
    ])
  )
}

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

describe.each(Object.keys(COMMANDS) as Base[])("%s's command", (base) => {
  it("writes its words in English without a provider", async () => {
    await draw(base, () => commandDialog(base))
    await expect.poll(commandWords).toEqual({
      title: "Command Palette",
      description: "Search for a command to run...",
      list: "Suggestions",
    })
  })

  it("writes them from the provider", async () => {
    await draw(base, () =>
      provided(
        {
          command: {
            title: "Palette de commandes",
            description: "Cherchez une commande à lancer…",
            list: "Suggestions de commandes",
          },
        },
        () => commandDialog(base)
      )
    )
    await expect.poll(commandWords).toEqual({
      title: "Palette de commandes",
      description: "Cherchez une commande à lancer…",
      list: "Suggestions de commandes",
    })
  })

  it("writes its own props over the provider's", async () => {
    await draw(base, () =>
      provided(
        {
          command: {
            title: "Palette de commandes",
            description: "Cherchez une commande à lancer…",
            list: "Suggestions de commandes",
          },
        },
        () =>
          commandDialog(base, {
            title: "Befehle",
            description: "Suchen Sie einen Befehl",
            list: "Vorschläge",
          })
      )
    )
    await expect.poll(commandWords).toEqual({
      title: "Befehle",
      description: "Suchen Sie einen Befehl",
      list: "Vorschläge",
    })
  })
})

const QUESTIONNAIRES = {
  ark: arkQuestionnaire,
  reka: rekaQuestionnaire,
  uisdk: uisdkQuestionnaire,
  kirana: kiranaQuestionnaire,
}

/** A questionnaire on `base` of a required item and an optional one, each with its error. */
function questionnaire(base: Base): VNodeChild {
  const {
    Questionnaire,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireError,
    QuestionnaireItem,
    QuestionnaireProgress,
    QuestionnaireTitle,
  } = QUESTIONNAIRES[base]
  const item = (name: string, required: boolean) =>
    h(QuestionnaireItem, { name, required }, () => [
      h(QuestionnaireTitle, null, () => name),
      h(QuestionnaireChoices, null, () =>
        h(QuestionnaireChoice, { value: "yes" }, () => "Yes")
      ),
      h(QuestionnaireError),
    ])
  return h(
    Questionnaire,
    {
      items: [{ name: "runtime", required: true }, { name: "notes" }],
    },
    () => [
      h(QuestionnaireProgress),
      item("runtime", true),
      item("notes", false),
    ]
  )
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

describe.each(Object.keys(QUESTIONNAIRES) as Base[])(
  "%s's questionnaire",
  (base) => {
    it("writes its progress and errors in English without a provider", async () => {
      await draw(base, () => questionnaire(base))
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

    it("writes them from the provider", async () => {
      await draw(base, () =>
        provided(
          {
            questionnaire: {
              progressLabel: "Avancement",
              progress: (current, total) => `Question ${current} sur ${total}`,
              requiredError: "Choisissez une réponse.",
              optionalError: "Choisissez une réponse ou passez.",
            },
          },
          () => questionnaire(base)
        )
      )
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
  }
)
