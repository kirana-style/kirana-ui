import { createMemo, createSignal, splitProps, untrack } from "solid-js"
import { IconPlaceholder } from "../../ui/icon-placeholder"
import { CodeBlock, CodeBlockContent } from "../../ui/code-block"
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../../ui/trace"
import { css } from "@kirana-style/core"
import { space } from "../../../../core/scales"
import type { Sx } from "@kirana-style/core"
import type { ToolPart, ToolResultPart } from "./types"

export function CommandRow(props: {
  part: ToolPart
  result?: ToolResultPart | undefined
  streaming: boolean
  defaultOpen?: boolean | undefined
  sx?: Sx | undefined
  class?: string | undefined
}) {
  const [local] = splitProps(props, [
    "part",
    "result",
    "streaming",
    "defaultOpen",
    "sx",
    "class",
  ])
  const styles = {
    commandRowCodeBlockContent: css({
      maxHeight: { "*": null, base: space[64] },
    }),
  }

  function getTitle(part: ToolPart, running: boolean) {
    const command = part.input?.command

    if (part.state === "complete") {
      return part.output?.exitCode === 0
        ? `Ran ${command}`
        : `${command} exited with code ${part.output?.exitCode}`
    }

    return running ? `Running ${command}` : `Failed to run ${command}`
  }

  const output = createMemo(() => local.part.output?.output ?? "")
  const [open, setOpen] = createSignal(untrack(() => local.defaultOpen))
  const running = createMemo(
    () =>
      local.streaming &&
      local.part.state !== "complete" &&
      local.part.state !== "error"
  )
  const failed = createMemo(
    () =>
      !running() &&
      (local.part.state !== "complete" || local.part.output?.exitCode !== 0)
  )

  return (
    <TraceCollapsible
      open={open() ?? (running() && output().length > 0)}
      onOpenChange={(details: { open: boolean }) => setOpen(details.open)}
    >
      <TraceCollapsibleTrigger>
        <TraceLine
          status={running() ? "running" : failed() ? "error" : undefined}
        >
          <TraceIcon>
            <IconPlaceholder
              lucide="CommandIcon"
              tabler="IconCommand"
              hugeicons="CommandIcon"
              phosphor="CommandIcon"
              remixicon="RiCommandLine"
            />
          </TraceIcon>
          <TraceTitle>{getTitle(local.part, running())}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm">
          <CodeBlockContent wrap sx={styles.commandRowCodeBlockContent}>
            {local.part.state === "error" ? local.result?.error : output()}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}
