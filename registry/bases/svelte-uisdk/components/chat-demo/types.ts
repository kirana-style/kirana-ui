import type { UIDataTypes, UIMessage } from "ai"

/** The chat demo's messages: the AI SDK's, with its one tool, `runCommand`. */
export type ChatMessage = UIMessage<
  unknown,
  UIDataTypes,
  {
    runCommand: {
      input: { command: string }
      output: { stdout: string }
    }
  }
>

export type ChatPart = ChatMessage["parts"][number]

export type ToolPart = Extract<ChatPart, { type: "tool-runCommand" }>

/** A part drawn as a step of the reply's trace: its reasoning, or a command it ran. */
export function isStep(
  part: ChatPart
): part is Extract<ChatPart, { type: "reasoning" }> | ToolPart {
  return part.type === "reasoning" || part.type === "tool-runCommand"
}
