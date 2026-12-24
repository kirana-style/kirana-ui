<script lang="ts">
  /** A command the agent ran, as a trace row: its output folded under it once it has one. */
  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { space } from "../../../../core/scales"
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
  import type { ToolPart, ToolResultPart } from "./types"

  let {
    part,
    result,
    streaming,
  }: {
    part: ToolPart
    result?: ToolResultPart | undefined
    streaming: boolean
  } = $props()

  const styles = {
    toolRowCodeBlockContent: css({
      maxHeight: { "*": null, base: space[64] },
    }),
  }

  const command = $derived(
    (part.input as { command?: string | undefined } | undefined)?.command
  )
</script>

{#if part.state === "complete" || part.state === "error"}
  {const failed = $derived(part.state === "error")}
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine status={failed ? "error" : undefined}>
        <TraceIcon>
          <IconPlaceholder
            lucide="CommandIcon"
            tabler="IconCommand"
            hugeicons="CommandIcon"
            phosphor="CommandIcon"
            remixicon="RiCommandLine"
          />
        </TraceIcon>
        <TraceTitle>{failed ? "Failed to run" : "Ran"} {command}</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>
      <CodeBlock size="sm">
        <CodeBlockContent wrap sx={styles.toolRowCodeBlockContent}>
          {failed
            ? result?.error
            : (part.output as { stdout: string } | undefined)?.stdout}
        </CodeBlockContent>
      </CodeBlock>
    </TraceCollapsibleContent>
  </TraceCollapsible>
{:else}
  <TraceLine status={streaming ? "running" : "error"}>
    <TraceIcon>
      <IconPlaceholder
        lucide="CommandIcon"
        tabler="IconCommand"
        hugeicons="CommandIcon"
        phosphor="CommandIcon"
        remixicon="RiCommandLine"
      />
    </TraceIcon>
    <TraceTitle>{streaming ? "Running" : "Failed to run"} {command}</TraceTitle>
  </TraceLine>
{/if}
