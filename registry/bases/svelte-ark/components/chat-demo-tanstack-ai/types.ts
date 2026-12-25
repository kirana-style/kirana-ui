import type { UIMessage } from "@tanstack/ai-svelte"

export type ChatPart = UIMessage["parts"][number]

export type ToolPart = Extract<ChatPart, { type: "tool-call" }>

export type ToolResultPart = Extract<ChatPart, { type: "tool-result" }>

/** A part drawn as a step of the reply's trace: its thinking, or a command it ran. */
export function isStep(
  part: ChatPart
): part is Extract<ChatPart, { type: "thinking" }> | ToolPart {
  return (
    part.type === "thinking" ||
    (part.type === "tool-call" && part.name === "runCommand")
  )
}
