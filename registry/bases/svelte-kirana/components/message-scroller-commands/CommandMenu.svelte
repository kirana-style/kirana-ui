<script lang="ts">
  /** Jumps to a user's message from outside the transcript, through `useMessageScroller()`. */
  import { css } from "@kirana-style/core"
  import { Button } from "../../ui/button"
  import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
  } from "../../ui/dropdown-menu"
  import { useMessageScroller } from "../../ui/message-scroller"
  import { space } from "../../../../core/scales"

  let { messages }: { messages: { id: string; text: string }[] } = $props()

  const styles = {
    commandMenuDropdownMenuContent: css({
      width: { "*": null, base: space[64] },
    }),
    commandMenuSpan: css({
      WebkitLineClamp: "1",
      WebkitBoxOrient: "vertical",
      display: "-webkit-box",
      overflow: "hidden",
      minWidth: space["0"],
    }),
  }

  const { scrollToMessage } = useMessageScroller()

  function getTrimmedMessageText(text: string) {
    return text.length > 42 ? `${text.slice(0, 39)}...` : text
  }
</script>

<DropdownMenu>
  <DropdownMenuTrigger>
    {#snippet asChild(props)}
      <Button
        {...props()}
        class={props().class}
        style={props().style}
        type="button"
        variant="secondary"
      >
        Jump to...
      </Button>
    {/snippet}
  </DropdownMenuTrigger>
  <DropdownMenuContent
    align="end"
    side="bottom"
    sx={styles.commandMenuDropdownMenuContent}
  >
    <DropdownMenuGroup>
      <DropdownMenuLabel>Conversations</DropdownMenuLabel>
      {#each messages as message (message.id)}
        <DropdownMenuItem
          onclick={() =>
            scrollToMessage(message.id, { align: "start", behavior: "smooth" })
          }
        >
          <span sx={styles.commandMenuSpan}>
            {getTrimmedMessageText(message.text)}
          </span>
        </DropdownMenuItem>
      {/each}
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>
