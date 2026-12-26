/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on ui-sdk and on Kirana Primitives (Solid 2): a dialog's close button is named "Close",
 * the provider's `dialog.close` inside one, and its `closeLabel` when it is given one; and so are
 * the words a primitive writes for the registry's parts (a carousel's, a scroller's, a star's).
 */
import type { JSX } from "@solidjs/web"
import { describe, expect, it } from "vite-plus/test"

import * as kiranaCarousel from "@workspace/registry/bases/solid-kirana/ui/carousel.tsx"
import * as kiranaDialog from "@workspace/registry/bases/solid-kirana/ui/dialog.tsx"
import * as kiranaScroller from "@workspace/registry/bases/solid-kirana/ui/message-scroller.tsx"
import { Rating as KiranaRating } from "@workspace/registry/bases/solid-kirana/ui/rating.tsx"
import * as uisdkDialog from "@workspace/registry/bases/solid-uisdk/ui/dialog.tsx"
import * as uisdkScroller from "@workspace/registry/bases/solid-uisdk/ui/message-scroller.tsx"
import { LabelsProvider } from "@workspace/registry/lib/solid2/labels-provider.tsx"

import { mountView, settle } from "./page"

const DIALOGS = { uisdk: uisdkDialog, kirana: kiranaDialog }

/** A dialog open on `base`, its content given `closeLabel`. */
function openDialog(base: keyof typeof DIALOGS, closeLabel?: string) {
  const { Dialog, DialogContent, DialogTitle } = DIALOGS[base]
  const own = closeLabel === undefined ? {} : { closeLabel }
  return (
    <Dialog open>
      <DialogContent {...own}>
        <DialogTitle>Settings</DialogTitle>
      </DialogContent>
    </Dialog>
  )
}

/** `view` on the page, once the open dialog is drawn in its portal. */
async function draw(view: () => JSX.Element) {
  const mounted = await mountView(view)
  await expect
    .poll(() => document.querySelector('[data-slot="dialog-content"]'))
    .not.toBeNull()
  await settle()
  return mounted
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

describe.each(Object.keys(DIALOGS) as (keyof typeof DIALOGS)[])(
  "%s",
  (base) => {
    it("names the close button in English without a provider", async () => {
      const { errors } = await draw(() => openDialog(base))
      expect(closeName()).toBe("Close")
      expect(errors).toEqual([])
    })

    it("names it from the provider", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
          {openDialog(base)}
        </LabelsProvider>
      ))
      expect(closeName()).toBe("Fermer")
      expect(errors).toEqual([])
    })

    it("names it from its own prop over the provider's", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
          {openDialog(base, "Schließen")}
        </LabelsProvider>
      ))
      expect(closeName()).toBe("Schließen")
      expect(errors).toEqual([])
    })

    it("keeps an outer provider's strings an inner one does not name", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={{ dialog: { close: "Fermer" } }}>
          <LabelsProvider labels={{ sheet: { close: "Zamknij" } }}>
            {openDialog(base)}
          </LabelsProvider>
        </LabelsProvider>
      ))
      expect(closeName()).toBe("Fermer")
      expect(errors).toEqual([])
    })
  }
)

/** A carousel of two slides on Kirana Primitives. */
function carousel() {
  const { Carousel, CarouselContent, CarouselItem } = kiranaCarousel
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

describe("kirana's carousel", () => {
  it("calls itself and its slides in English without a provider", async () => {
    const { errors } = await mountView(carousel)
    expect(roleDescriptions()).toEqual(["carousel", "slide"])
    expect(errors).toEqual([])
  })

  it("calls them from the provider", async () => {
    const { errors } = await mountView(() => (
      <LabelsProvider
        labels={{ carousel: { carousel: "carrousel", slide: "diapositive" } }}
      >
        {carousel()}
      </LabelsProvider>
    ))
    expect(roleDescriptions()).toEqual(["carrousel", "diapositive"])
    expect(errors).toEqual([])
  })
})

const SCROLLERS = { uisdk: uisdkScroller, kirana: kiranaScroller }

/** A conversation of one message on `base`, its viewport given `label` as its own name. */
function scroller(base: keyof typeof SCROLLERS, label?: string) {
  const {
    MessageScroller,
    MessageScrollerViewport,
    MessageScrollerContent,
    MessageScrollerItem,
  } = SCROLLERS[base]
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

describe.each(Object.keys(SCROLLERS) as (keyof typeof SCROLLERS)[])(
  "%s's message scroller",
  (base) => {
    it("names its viewport in English without a provider", async () => {
      const { errors } = await mountView(() => scroller(base))
      expect(viewportName()).toBe("Messages")
      expect(errors).toEqual([])
    })

    it("names it from the provider, and from its own aria-label over that", async () => {
      const { errors } = await mountView(() => (
        <LabelsProvider labels={{ messageScroller: { label: "Nachrichten" } }}>
          {scroller(base)}
          {scroller(base, "Unterhaltung")}
        </LabelsProvider>
      ))
      const names = [
        ...document.querySelectorAll('[data-slot="message-scroller-viewport"]'),
      ].map((viewport) => viewport.getAttribute("aria-label"))
      expect(names).toEqual(["Nachrichten", "Unterhaltung"])
      expect(errors).toEqual([])
    })
  }
)

describe("kirana's rating", () => {
  it("names each star from the provider", async () => {
    const { errors } = await mountView(() => (
      <LabelsProvider
        labels={{ rating: { item: (value, count) => `${value} sur ${count}` } }}
      >
        <KiranaRating count={2} />
      </LabelsProvider>
    ))
    const names = [
      ...document.querySelectorAll('[data-slot="rating-item"]'),
    ].map((item) => item.getAttribute("aria-label"))
    expect(names).toEqual(["1 sur 2", "2 sur 2"])
    expect(errors).toEqual([])
  })
})
