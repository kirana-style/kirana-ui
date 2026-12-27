/**
 * The labels provider translates the words a component writes itself, and a part's own prop wins
 * over it, on Ark UI (Solid 1): a dialog's close button is named "Close", the provider's
 * `dialog.close` inside one, and its `closeLabel` when it is given one; and the message scroller's
 * viewport, which Kirana Primitives' core names "Messages", is named so too, as are a command's
 * title, description and list, and the progress and errors the questionnaire's logic writes.
 */
import type { JSX } from "solid-js"
import { describe, expect, it } from "vite-plus/test"

import * as arkCommand from "@workspace/registry/bases/solid-ark/ui/command.tsx"
import * as arkDialog from "@workspace/registry/bases/solid-ark/ui/dialog.tsx"
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerViewport,
} from "@workspace/registry/bases/solid-ark/ui/message-scroller.tsx"
import * as arkQuestionnaire from "@workspace/registry/bases/solid-ark/ui/questionnaire.tsx"
import { LabelsProvider } from "@workspace/registry/lib/solid/labels-provider.tsx"

import { mountView, settle } from "./page"

const DIALOGS = { ark: arkDialog }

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

/** A conversation of one message, its viewport given `label` as its own name. */
function scroller(label?: string) {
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

/** Each viewport's role and name, in order. */
function viewports() {
  return [
    ...document.querySelectorAll('[data-slot="message-scroller-viewport"]'),
  ].map((viewport) => [
    viewport.getAttribute("role"),
    viewport.getAttribute("aria-label"),
  ])
}

describe("ark's message scroller", () => {
  it("names its viewport in English without a provider", async () => {
    const { errors } = await mountView(() => scroller())
    expect(viewports()).toEqual([["region", "Messages"]])
    expect(errors).toEqual([])
  })

  it("names it from the provider, and from its own aria-label over that", async () => {
    const { errors } = await mountView(() => (
      <LabelsProvider labels={{ messageScroller: { label: "Nachrichten" } }}>
        {scroller()}
        {scroller("Unterhaltung")}
      </LabelsProvider>
    ))
    expect(viewports()).toEqual([
      ["region", "Nachrichten"],
      ["region", "Unterhaltung"],
    ])
    expect(errors).toEqual([])
  })
})

const COMMANDS = { ark: arkCommand }
const QUESTIONNAIRES = { ark: arkQuestionnaire }

type WordsBase = keyof typeof COMMANDS

/** An open command dialog on `base`, its title, description and list given `own` words. */
function commandDialog(
  base: WordsBase,
  own: { title?: string; description?: string; list?: string } = {}
) {
  const { Command, CommandDialog, CommandInput, CommandItem, CommandList } =
    COMMANDS[base]
  const { list, ...dialog } = own
  return (
    <CommandDialog open {...dialog}>
      <Command>
        <CommandInput placeholder="Type a command" />
        <CommandList {...(list === undefined ? {} : { "aria-label": list })}>
          <CommandItem value="calendar">Calendar</CommandItem>
        </CommandList>
      </Command>
    </CommandDialog>
  )
}

/** A questionnaire on `base` of a required item and an optional one, each with its error. */
function questionnaire(base: WordsBase) {
  const {
    Questionnaire,
    QuestionnaireChoice,
    QuestionnaireChoices,
    QuestionnaireError,
    QuestionnaireItem,
    QuestionnaireProgress,
    QuestionnaireTitle,
  } = QUESTIONNAIRES[base]
  const item = (name: string, required: boolean) => (
    <QuestionnaireItem name={name} required={required}>
      <QuestionnaireTitle>{name}</QuestionnaireTitle>
      <QuestionnaireChoices>
        <QuestionnaireChoice value="yes">Yes</QuestionnaireChoice>
      </QuestionnaireChoices>
      <QuestionnaireError />
    </QuestionnaireItem>
  )
  return (
    <Questionnaire
      items={[{ name: "runtime", required: true }, { name: "notes" }]}
    >
      <QuestionnaireProgress />
      {item("runtime", true)}
      {item("notes", false)}
    </Questionnaire>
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

const FRENCH = {
  command: {
    title: "Palette de commandes",
    description: "Cherchez une commande à lancer…",
    list: "Suggestions de commandes",
  },
  questionnaire: {
    progressLabel: "Avancement",
    progress: (current: number, total: number) =>
      `Question ${current} sur ${total}`,
    requiredError: "Choisissez une réponse.",
    optionalError: "Choisissez une réponse ou passez.",
  },
}

describe.each(Object.keys(COMMANDS) as WordsBase[])(
  "%s's command and questionnaire",
  (base) => {
    it("write their words in English without a provider", async () => {
      const { errors } = await draw(() => (
        <>
          {commandDialog(base)}
          {questionnaire(base)}
        </>
      ))
      await expect.poll(commandWords).toEqual({
        title: "Command Palette",
        description: "Search for a command to run...",
        list: "Suggestions",
      })
      expect(questionnaireWords()).toEqual({
        progress: "Question 1 of 2",
        progressLabel: "Questionnaire progress",
        progressValue: "Question 1 of 2",
        errors: [
          "Choose an answer to continue.",
          "Choose an answer or skip this question.",
        ],
      })
      expect(errors).toEqual([])
    })

    it("write them from the provider", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={FRENCH}>
          {commandDialog(base)}
          {questionnaire(base)}
        </LabelsProvider>
      ))
      await expect.poll(commandWords).toEqual({
        title: "Palette de commandes",
        description: "Cherchez une commande à lancer…",
        list: "Suggestions de commandes",
      })
      expect(questionnaireWords()).toEqual({
        progress: "Question 1 sur 2",
        progressLabel: "Avancement",
        progressValue: "Question 1 sur 2",
        errors: [
          "Choisissez une réponse.",
          "Choisissez une réponse ou passez.",
        ],
      })
      expect(errors).toEqual([])
    })

    it("write the command's own props over the provider's", async () => {
      const { errors } = await draw(() => (
        <LabelsProvider labels={FRENCH}>
          {commandDialog(base, {
            title: "Befehle",
            description: "Suchen Sie einen Befehl",
            list: "Vorschläge",
          })}
        </LabelsProvider>
      ))
      await expect.poll(commandWords).toEqual({
        title: "Befehle",
        description: "Suchen Sie einen Befehl",
        list: "Vorschläge",
      })
      expect(errors).toEqual([])
    })
  }
)
