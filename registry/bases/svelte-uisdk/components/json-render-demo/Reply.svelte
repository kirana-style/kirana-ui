<script lang="ts">
  /** A reply: its text where it falls, and the screen its patches build where the first one is. */
  import { buildSpecFromParts } from "@json-render/svelte"

  import { JsonRender } from "../../ui/json-render"
  import { Message, MessageContent } from "../../ui/message"
  import { css } from "@kirana-style/core"
  import { space } from "../../../../core/scales"
  import type { ChatMessage } from "./screens"

  const styles = {
    messageContent: css({
      width: { "*": null, base: "100%" },
      gap: { "*": null, base: space[4] },
    }),
  }

  let { message, streaming }: { message: ChatMessage; streaming: boolean } =
    $props()
  const spec = $derived(buildSpecFromParts(message.parts))
  const first = $derived(
    message.parts.findIndex((part) => part.type === "data-spec")
  )
</script>

<Message>
  <MessageContent sx={styles.messageContent}>
    {#each message.parts as part, index (index)}
      {#if part.type === "text"}
        <p>{part.text}</p>
      {:else if index === first}
        <JsonRender {spec} loading={streaming} />
      {/if}
    {/each}
  </MessageContent>
</Message>
