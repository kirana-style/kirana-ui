import { useChat } from "@ai-sdk/react"
import type { Spec, SpecDataPart } from "@json-render/core"
import { useJsonRenderMessage } from "@json-render/react"
import type { UIMessage } from "ai"

import { createChat, getMessageText } from "../../../lib/ai"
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

/** A message whose data parts are json-render's: each one a JSON Patch to the screen. */
type ChatMessage = UIMessage<unknown, { spec: SpecDataPart }>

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

/** A screen as a model streams it: its root, its state, then each element, one patch at a time. */
function patches(spec: Spec): SpecDataPart[] {
  return [
    { type: "patch", patch: { op: "add", path: "/root", value: spec.root } },
    { type: "patch", patch: { op: "add", path: "/state", value: spec.state } },
    ...Object.entries(spec.elements).map(([key, element]): SpecDataPart => ({
      type: "patch",
      patch: { op: "add", path: `/elements/${key}`, value: element },
    })),
  ]
}

const chat = createChat<ChatMessage>()
  .user("Sign me up for the beta.")
  .assistant(({ writer }) => {
    writer.text("Here is the form. Join once it is filled in.")
    for (const part of patches(SIGNUP)) {
      writer.sleep(160).data({ type: "data-spec", data: part })
    }
  })
  .user("What does each plan include?")
  .assistant(({ writer }) => {
    writer.text("Two plans. Switch between them:")
    for (const part of patches(PLANS)) {
      writer.sleep(160).data({ type: "data-spec", data: part })
    }
  })

// The first exchange is already there: the page opens on a screen, and the next reply streams.
const initialMessages = chat.get(2)
const transport = chat.transport({ delayMs: 20 })

/** A reply: its text where it falls, and the screen its patches build where the first one is. */
function Reply({
  message,
  streaming,
}: {
  message: ChatMessage
  streaming: boolean
}) {
  const { spec } = useJsonRenderMessage(message.parts)
  const first = message.parts.findIndex((part) => part.type === "data-spec")
  return (
    <Message>
      <MessageContent sx={styles.messageContent}>
        {message.parts.map((part, index) => {
          if (part.type === "text") return <p key={index}>{part.text}</p>
          if (index !== first) return null
          return <JsonRender key={index} spec={spec} loading={streaming} />
        })}
      </MessageContent>
    </Message>
  )
}

export default function JsonRenderDemo() {
  const { messages, sendMessage, setMessages, status } = useChat({
    messages: initialMessages,
    transport,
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
            onPress={() =>
              nextMessage
                ? sendMessage(nextMessage)
                : setMessages(initialMessages)
            }
          >
            {nextMessage ? "Send message" : "Reset"}
          </Button>
        )}
      </div>
    </div>
  )
}
