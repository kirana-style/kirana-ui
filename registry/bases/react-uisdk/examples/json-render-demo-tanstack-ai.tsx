import { applySpecPatch, splitSpecText } from "@json-render/core"
import type { Spec } from "@json-render/core"
import { useChat } from "@tanstack/ai-react"
import type { UIMessage } from "@tanstack/ai-client"
import { useMemo } from "react"

import { createChat, getMessageText } from "../../../lib/tanstack-ai"
import { Bubble, BubbleContent } from "../ui/bubble"
import { Button } from "../ui/button"
import { JsonRender } from "../ui/json-render"
import { Message, MessageContent } from "../ui/message"
import { css } from "@kirana-style/core"
import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  // At the frame's top, where a chat's first message is, not in its middle.
  div: css({
    display: "flex",
    alignSelf: "flex-start",
    minHeight: space[72],
    width: "100%",
    maxWidth: containerSize.lg,
    flexDirection: "column",
    gap: space[4],
    paddingBlock: space[6],
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
  messageContent: css({
    width: { "*": null, base: "100%" },
    gap: { "*": null, base: space[4] },
  }),
  button: css({
    marginTop: { "*": null, base: "auto" },
    alignSelf: { "*": null, base: "flex-start" },
  }),
}

/** A sign-up form: bound fields, checks, and an alert once the form is valid. */
const SIGNUP: Spec = {
  root: "signup",
  state: { form: { name: "", email: "", role: "", updates: true } },
  elements: {
    signup: {
      type: "Card",
      props: {
        title: "Join the beta",
        description: "We will write when your seat is ready.",
        maxWidth: "md",
      },
      children: ["name", "email", "role", "updates", "join", "joined"],
    },
    name: {
      type: "Input",
      props: {
        label: "Name",
        name: "name",
        placeholder: "Ada Lovelace",
        value: { $bindState: "/form/name" },
        checks: [{ type: "required", message: "Enter your name." }],
      },
    },
    email: {
      type: "Input",
      props: {
        label: "Email",
        name: "email",
        type: "email",
        placeholder: "ada@example.com",
        value: { $bindState: "/form/email" },
        checks: [
          { type: "required", message: "Enter your email." },
          { type: "email", message: "Enter an email address." },
        ],
      },
    },
    role: {
      type: "Select",
      props: {
        label: "Role",
        name: "role",
        options: ["Engineer", "Designer", "Product", "Other"],
        placeholder: "Choose one",
        value: { $bindState: "/form/role" },
      },
    },
    updates: {
      type: "Switch",
      props: {
        label: "Email me product updates",
        name: "updates",
        checked: { $bindState: "/form/updates" },
      },
    },
    join: {
      type: "Button",
      props: { label: "Join the beta", variant: "primary" },
      on: {
        press: { action: "validateForm", params: { statePath: "/result" } },
      },
    },
    joined: {
      type: "Alert",
      props: {
        title: { $template: "You are on the list, ${/form/name}." },
        message: {
          $template: "We will email ${/form/email} when your seat is ready.",
        },
        type: "success",
      },
      visible: { $state: "/result/valid" },
    },
  },
}

/** Two plans in tabs, each shown while its tab is chosen. */
const PLANS: Spec = {
  root: "plans",
  state: { plan: "team" },
  elements: {
    plans: {
      type: "Tabs",
      props: {
        tabs: [
          { label: "Starter", value: "starter" },
          { label: "Team", value: "team" },
        ],
        value: { $bindState: "/plan" },
      },
      children: ["starter", "team"],
    },
    starter: {
      type: "Card",
      props: { title: "Starter", description: "Free, for one person." },
      children: ["starter-features"],
      visible: { $state: "/plan", eq: "starter" },
    },
    "starter-features": {
      type: "Table",
      props: {
        columns: ["Feature", "Included"],
        rows: [
          ["Projects", "3"],
          ["Screens a month", "50"],
          ["Support", "Community"],
        ],
      },
    },
    team: {
      type: "Card",
      props: { title: "Team", description: "$12 a seat, billed monthly." },
      children: ["team-badge", "team-features"],
      visible: { $state: "/plan", eq: "team" },
    },
    "team-badge": {
      type: "Badge",
      props: { text: "Most chosen", variant: "secondary" },
    },
    "team-features": {
      type: "Table",
      props: {
        columns: ["Feature", "Included"],
        rows: [
          ["Projects", "Unlimited"],
          ["Screens a month", "Unlimited"],
          ["Support", "Priority"],
        ],
      },
    },
  },
}

/**
 * A screen as a model writes it in its reply, after its prose: a JSON Patch a line, its root, its
 * state, then each element (json-render's inline mode).
 */
function lines(spec: Spec): string[] {
  return [
    { op: "add", path: "/root", value: spec.root },
    { op: "add", path: "/state", value: spec.state },
    ...Object.entries(spec.elements).map(([key, element]) => ({
      op: "add",
      path: `/elements/${key}`,
      value: element,
    })),
  ].map((patch) => JSON.stringify(patch))
}

const chat = createChat()
  .user("Sign me up for the beta.")
  .assistant(({ writer }) => {
    writer.text("Here is the form. Join once it is filled in.\n\n")
    for (const line of lines(SIGNUP)) {
      writer.sleep(160).text(`${line}\n`, { mode: "instant" })
    }
  })
  .user("What does each plan include?")
  .assistant(({ writer }) => {
    writer.text("Two plans. Switch between them:\n\n")
    for (const line of lines(PLANS)) {
      writer.sleep(160).text(`${line}\n`, { mode: "instant" })
    }
  })

// The first exchange is already there: the page opens on a screen, and the next reply streams.
const initialMessages = chat.get(2)
const connection = chat.transport({ delayMs: 20 })

/**
 * A reply: its prose, and the screen its patch lines build where the first one is. A line still
 * being written is not prose: it is left out until it parses.
 */
function Reply({
  message,
  streaming,
}: {
  message: UIMessage
  streaming: boolean
}) {
  const text = getMessageText(message)
  const { segments, spec } = useMemo(() => {
    const split = splitSpecText(text).segments
    const built: Spec = { root: "", elements: {} }
    for (const segment of split) {
      if (segment.type === "patch") applySpecPatch(built, segment.patch)
    }
    return { segments: split, spec: built }
  }, [text])
  const first = segments.findIndex((segment) => segment.type === "patch")
  return (
    <Message>
      <MessageContent sx={styles.messageContent}>
        {segments.map((segment, index) => {
          if (segment.type === "text") {
            const prose = segment.text.trim()
            return prose && !prose.startsWith("{") ? (
              <p key={index}>{prose}</p>
            ) : null
          }
          if (index !== first) return null
          return <JsonRender key={index} spec={spec} loading={streaming} />
        })}
      </MessageContent>
    </Message>
  )
}

export default function JsonRenderDemoTanstackAi() {
  const { messages, append, setMessages, status } = useChat({
    initialMessages,
    connection,
    threadId: "json-render-demo",
  })
  const nextMessage = chat.next(messages)
  const busy = status === "submitted" || status === "streaming"

  return (
    <div sx={page.example}>
      <div sx={styles.div}>
        {messages.map((message) =>
          message.role === "user" ? (
            <Message key={message.id} align="end">
              <MessageContent>
                <Bubble align="end" variant="muted">
                  <BubbleContent>{getMessageText(message)}</BubbleContent>
                </Bubble>
              </MessageContent>
            </Message>
          ) : (
            <Reply
              key={message.id}
              message={message}
              streaming={busy && message === messages.at(-1)}
            />
          )
        )}
        {!busy && (
          <Button
            variant="outline"
            size="sm"
            sx={styles.button}
            onClick={() =>
              nextMessage ? append(nextMessage) : setMessages(initialMessages)
            }
          >
            {nextMessage ? "Send message" : "Reset"}
          </Button>
        )}
      </div>
    </div>
  )
}
