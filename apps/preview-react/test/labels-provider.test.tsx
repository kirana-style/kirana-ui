/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on every base: a dialog's close button is named "Close", the provider's `dialog.close`
 * inside one, and its `closeLabel` when it is given one. So are a command's title, description and
 * list's name, and on React Aria, which names the list itself, its search field's.
 */
import type { ReactElement } from "react"
import { createRoot } from "react-dom/client"
import { describe, expect, it, onTestFinished } from "vite-plus/test"

import * as ariaCarousel from "@workspace/registry/bases/react-aria/ui/carousel"
import * as ariaCommand from "@workspace/registry/bases/react-aria/ui/command"
import * as ariaDialog from "@workspace/registry/bases/react-aria/ui/dialog"
import * as baseCarousel from "@workspace/registry/bases/react-base/ui/carousel"
import * as baseCommand from "@workspace/registry/bases/react-base/ui/command"
import * as baseDialog from "@workspace/registry/bases/react-base/ui/dialog"
import * as kiranaCarousel from "@workspace/registry/bases/react-kirana/ui/carousel"
import * as kiranaCommand from "@workspace/registry/bases/react-kirana/ui/command"
import * as kiranaDialog from "@workspace/registry/bases/react-kirana/ui/dialog"
import {
  FileUpload as KiranaFileUpload,
  FileUploadList as KiranaFileUploadList,
} from "@workspace/registry/bases/react-kirana/ui/file-upload"
import * as kiranaScroller from "@workspace/registry/bases/react-kirana/ui/message-scroller"
import { Rating as KiranaRating } from "@workspace/registry/bases/react-kirana/ui/rating"
import { TagsInput as KiranaTagsInput } from "@workspace/registry/bases/react-kirana/ui/tags-input"
import * as uisdkCarousel from "@workspace/registry/bases/react-uisdk/ui/carousel"
import * as uisdkCommand from "@workspace/registry/bases/react-uisdk/ui/command"
import * as uisdkDialog from "@workspace/registry/bases/react-uisdk/ui/dialog"
import { Toaster as KiranaToaster } from "@workspace/registry/bases/react-kirana/ui/toast"
import { LabelsProvider } from "@workspace/registry/lib/labels-provider"

import { act, settle } from "./page"

const DIALOGS = {
  base: baseDialog,
  uisdk: uisdkDialog,
  kirana: kiranaDialog,
}

type Base = keyof typeof DIALOGS | "aria"

/** A dialog open on `base`, the part holding its close button given `closeLabel`. */
function openDialog(base: Base, closeLabel?: string) {
  const own = closeLabel === undefined ? {} : { closeLabel }
  if (base === "aria") {
    const { Dialog, DialogTitle } = ariaDialog
    return (
      <Dialog isOpen {...own}>
        <DialogTitle>Settings</DialogTitle>
      </Dialog>
    )
  }
  const { Dialog, DialogContent, DialogTitle } = DIALOGS[base]
  return (
    <Dialog open>
      <DialogContent {...own}>
        <DialogTitle>Settings</DialogTitle>
      </DialogContent>
    </Dialog>
  )
}

/** `element` on the page, unmounted when the test ends. */
async function draw(element: ReactElement) {
  const container = document.createElement("div")
  document.body.append(container)
  const root = createRoot(container)
  await act(async () => root.render(element))
  await settle()
  onTestFinished(async () => {
    await act(async () => root.unmount())
    container.remove()
  })
}

/**
 * The open dialog's close button's name: its hidden text, which its icon adds nothing to. It is the
 * dialog's one button without an `aria-label`: React Aria's modal adds a hidden one of its own,
 * named "Dismiss".
 */
function closeName() {
  const buttons = document.querySelectorAll<HTMLElement>(
    '[data-slot="dialog-content"] button:not([aria-label])'
  )
  expect(buttons).toHaveLength(1)
  return buttons[0]?.textContent?.trim()
}

describe.each(["base", "aria", "uisdk", "kirana"] as const)("%s", (base) => {
  it("names the close button in English without a provider", async () => {
    await draw(openDialog(base))
    expect(closeName()).toBe("Close")
  })

  it("names it from the provider", async () => {
    await draw(
      <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
        {openDialog(base)}
      </LabelsProvider>
    )
    expect(closeName()).toBe("Fermer")
  })

  it("names it from its own prop over the provider's", async () => {
    await draw(
      <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
        {openDialog(base, "Schließen")}
      </LabelsProvider>
    )
    expect(closeName()).toBe("Schließen")
  })

  it("keeps an outer provider's strings an inner one does not name", async () => {
    await draw(
      <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
        <LabelsProvider labels={{ sheet: { close: "Zamknij" } }}>
          {openDialog(base)}
        </LabelsProvider>
      </LabelsProvider>
    )
    expect(closeName()).toBe("Fermer")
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
    await draw(<KiranaToaster />)
    expect(regionName()).toBe("Notifications")
  })

  it("names it from the provider", async () => {
    await draw(
      <LabelsProvider labels={{ toast: { label: "Benachrichtigungen" } }}>
        <KiranaToaster />
      </LabelsProvider>
    )
    expect(regionName()).toBe("Benachrichtigungen")
  })

  it("names it from its own label over the provider's", async () => {
    await draw(
      <LabelsProvider labels={{ toast: { label: "Benachrichtigungen" } }}>
        <KiranaToaster label="Notifications du site" />
      </LabelsProvider>
    )
    expect(regionName()).toBe("Notifications du site")
  })
})

const CAROUSELS = {
  base: baseCarousel,
  aria: ariaCarousel,
  uisdk: uisdkCarousel,
  kirana: kiranaCarousel,
}

/** A carousel of two slides on `base`. */
function carousel(base: Base) {
  const { Carousel, CarouselContent, CarouselItem } = CAROUSELS[base]
  return (
    <Carousel>
      <CarouselContent>
        <CarouselItem>One</CarouselItem>
        <CarouselItem>Two</CarouselItem>
      </CarouselContent>
    </Carousel>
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

describe.each(["base", "aria", "uisdk", "kirana"] as const)(
  "%s's carousel",
  (base) => {
    it("calls itself and its slides in English without a provider", async () => {
      await draw(carousel(base))
      expect(roleDescriptions()).toEqual(["carousel", "slide"])
    })

    it("calls them from the provider", async () => {
      await draw(
        <LabelsProvider
          labels={{ carousel: { carousel: "carrousel", slide: "diapositive" } }}
        >
          {carousel(base)}
        </LabelsProvider>
      )
      expect(roleDescriptions()).toEqual(["carrousel", "diapositive"])
    })
  }
)

/** A conversation of one message, its viewport given `label` as its own name. */
function scroller(label?: string) {
  const {
    MessageScroller,
    MessageScrollerViewport,
    MessageScrollerContent,
    MessageScrollerItem,
  } = kiranaScroller
  return (
    <MessageScroller>
      <MessageScrollerViewport
        {...(label === undefined ? {} : { "aria-label": label })}
      >
        <MessageScrollerContent>
          <MessageScrollerItem messageId="1">Hello</MessageScrollerItem>
        </MessageScrollerContent>
      </MessageScrollerViewport>
    </MessageScroller>
  )
}

function viewportName() {
  const viewport = document.querySelector(
    '[data-slot="message-scroller-viewport"]'
  )
  expect(viewport?.getAttribute("role")).toBe("region")
  return viewport?.getAttribute("aria-label")
}

describe("kirana's message scroller", () => {
  it("names its viewport in English without a provider", async () => {
    await draw(scroller())
    expect(viewportName()).toBe("Messages")
  })

  it("names it from the provider", async () => {
    await draw(
      <LabelsProvider labels={{ messageScroller: { label: "Nachrichten" } }}>
        {scroller()}
      </LabelsProvider>
    )
    expect(viewportName()).toBe("Nachrichten")
  })

  it("names it from its own aria-label over the provider's", async () => {
    await draw(
      <LabelsProvider labels={{ messageScroller: { label: "Nachrichten" } }}>
        {scroller("Unterhaltung")}
      </LabelsProvider>
    )
    expect(viewportName()).toBe("Unterhaltung")
  })
})

/** The names of what `selector` finds, in order. */
function names(selector: string) {
  return [...document.querySelectorAll(selector)].map((element) =>
    element.getAttribute("aria-label")
  )
}

describe("kirana's words the primitive writes for each item", () => {
  it("names each star in English without a provider", async () => {
    await draw(<KiranaRating count={3} />)
    expect(names('[data-slot="rating-item"]')).toEqual([
      "1 of 3",
      "2 of 3",
      "3 of 3",
    ])
  })

  it("names each star from the provider", async () => {
    await draw(
      <LabelsProvider
        labels={{ rating: { item: (value, count) => `${value} sur ${count}` } }}
      >
        <KiranaRating count={2} />
      </LabelsProvider>
    )
    expect(names('[data-slot="rating-item"]')).toEqual(["1 sur 2", "2 sur 2"])
  })

  it("names a tag's remove button and edit input from the provider", async () => {
    await draw(
      <LabelsProvider
        labels={{
          tagsInput: {
            remove: (tag) => `Retirer ${tag}`,
            edit: (tag) => `Modifier ${tag}`,
          },
        }}
      >
        <KiranaTagsInput defaultValue={["rouge"]} editable />
      </LabelsProvider>
    )
    expect(names('[data-slot="tags-input-item-remove"]')).toEqual([
      "Retirer rouge",
    ])
    expect(names('[data-slot="tags-input-item-input"]')).toEqual([
      "Modifier rouge",
    ])
  })

  it("keeps a root's own labels over the provider's", async () => {
    await draw(
      <LabelsProvider
        labels={{ fileUpload: { remove: (file) => `Retirer ${file}` } }}
      >
        <KiranaFileUpload
          labels={{ remove: (file) => `Supprimer ${file}` }}
          defaultFiles={[new File(["x"], "photo.png", { type: "image/png" })]}
        >
          <KiranaFileUploadList />
        </KiranaFileUpload>
      </LabelsProvider>
    )
    expect(names('[data-slot="file-upload-item-remove"]')).toEqual([
      "Supprimer photo.png",
    ])
  })
})

const COMMANDS = {
  base: baseCommand,
  uisdk: uisdkCommand,
  kirana: kiranaCommand,
}

/** An open command dialog on `base`, its title, description and list given `own` words. */
function commandDialog(
  base: keyof typeof COMMANDS,
  own: { title?: string; description?: string; list?: string } = {}
) {
  const { Command, CommandDialog, CommandInput, CommandItem, CommandList } =
    COMMANDS[base]
  const { list, ...dialog } = own
  return (
    <CommandDialog open {...dialog}>
      <Command>
        <CommandInput placeholder="Type a command" />
        <CommandList {...(list === undefined ? {} : { label: list })}>
          <CommandItem value="calendar">Calendar</CommandItem>
        </CommandList>
      </Command>
    </CommandDialog>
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

const FRENCH = {
  command: {
    title: "Palette de commandes",
    description: "Cherchez une commande à lancer…",
    list: "Suggestions de commandes",
    search: "Rechercher",
  },
}

describe.each(Object.keys(COMMANDS) as (keyof typeof COMMANDS)[])(
  "%s's command",
  (base) => {
    it("writes its words in English without a provider", async () => {
      await draw(commandDialog(base))
      await expect.poll(commandWords).toEqual({
        title: "Command Palette",
        description: "Search for a command to run...",
        list: "Suggestions",
      })
    })

    it("writes them from the provider", async () => {
      await draw(
        <LabelsProvider labels={FRENCH}>{commandDialog(base)}</LabelsProvider>
      )
      await expect.poll(commandWords).toEqual({
        title: "Palette de commandes",
        description: "Cherchez une commande à lancer…",
        list: "Suggestions de commandes",
      })
    })

    it("writes its own props over the provider's", async () => {
      await draw(
        <LabelsProvider labels={FRENCH}>
          {commandDialog(base, {
            title: "Befehle",
            description: "Suchen Sie einen Befehl",
            list: "Vorschläge",
          })}
        </LabelsProvider>
      )
      await expect.poll(commandWords).toEqual({
        title: "Befehle",
        description: "Suchen Sie einen Befehl",
        list: "Vorschläge",
      })
    })
  }
)

/**
 * An open command dialog on React Aria, its title and description given `own` words, its search
 * field given `placeholder`. React Aria names the list itself.
 */
function ariaCommandDialog(
  own: { title?: string; description?: string } = {},
  placeholder?: string
) {
  const { Command, CommandDialog, CommandInput, CommandItem, CommandList } =
    ariaCommand
  return (
    <CommandDialog open {...own}>
      <Command>
        <CommandInput {...(placeholder === undefined ? {} : { placeholder })} />
        <CommandList>
          <CommandItem id="calendar">Calendar</CommandItem>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}

/** The words of React Aria's command: its dialog's title and description, its search's name. */
function ariaCommandWords() {
  const { title, description } = commandWords()
  return {
    title,
    description,
    search: document
      .querySelector('[data-slot="command-input"]')
      ?.getAttribute("aria-label"),
  }
}

describe("aria's command", () => {
  it("writes its words in English without a provider", async () => {
    await draw(ariaCommandDialog())
    await expect.poll(ariaCommandWords).toEqual({
      title: "Command Palette",
      description: "Search for a command to run...",
      search: "Search",
    })
  })

  it("writes them from the provider", async () => {
    await draw(
      <LabelsProvider labels={FRENCH}>{ariaCommandDialog()}</LabelsProvider>
    )
    await expect.poll(ariaCommandWords).toEqual({
      title: "Palette de commandes",
      description: "Cherchez une commande à lancer…",
      search: "Rechercher",
    })
  })

  it("writes its own props over the provider's, the placeholder naming the search", async () => {
    await draw(
      <LabelsProvider labels={FRENCH}>
        {ariaCommandDialog(
          { title: "Befehle", description: "Suchen Sie einen Befehl" },
          "Befehl suchen"
        )}
      </LabelsProvider>
    )
    await expect.poll(ariaCommandWords).toEqual({
      title: "Befehle",
      description: "Suchen Sie einen Befehl",
      search: "Befehl suchen",
    })
  })
})
