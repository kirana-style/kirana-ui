<script setup lang="ts">
import { css } from "@kirana-style/core"

import { space } from "../../../../core/scales"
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

/** Jumps to each of `messages` from outside the transcript, through the scroller's hook. */
const { messages } = defineProps<{
  messages: { id: string; text: string }[]
}>()

const { scrollToMessage } = useMessageScroller()

function getTrimmedMessageText({ text }: { text: string }) {
  return text.length > 42 ? `${text.slice(0, 39)}...` : text
}
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button type="button" variant="secondary">Jump to...</Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent
      align="end"
      side="bottom"
      :sx="styles.commandMenuDropdownMenuContent"
    >
      <DropdownMenuGroup>
        <DropdownMenuLabel>Conversations</DropdownMenuLabel>
        <DropdownMenuItem
          v-for="message in messages"
          :key="message.id"
          @click="
            scrollToMessage(message.id, { align: 'start', behavior: 'smooth' })
          "
        >
          <span :sx="styles.commandMenuSpan">
            {{ getTrimmedMessageText(message) }}
          </span>
        </DropdownMenuItem>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
