<script setup lang="ts">
import { css } from "@kirana-style/core"
import { computed } from "vue"

import { cardCtx } from "../../../../core/context"
import { fontSize, lineHeight } from "../../../../core/scales"
import { theme } from "../../../../core/tokens"
import { CardFooter } from "../../ui/card"
import { useMessageScrollerScrollable } from "../../ui/message-scroller"

const styles = {
  scrollStateFooterCardFooter: css({
    justifyContent: { "*": null, base: "center" },
    borderStyle: { "*": null, base: "solid" },
    borderTopWidth: { "*": null, base: "1px" },
    // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
    borderTopColor: theme.border,
    textAlign: { "*": null, base: "center" },
    fontSize: { "*": null, base: fontSize.sm },
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
    // Upstream's `[.border-t]:pt-(--card-spacing)`.
    paddingTop: cardCtx.spacing,
  }),
}

/** Where the reader can scroll to, from the scroller's scrollable hook. */
const { start, end } = useMessageScrollerScrollable()

const status = computed(() => {
  if (start.value && end.value) return "You can scroll both ways."
  if (end.value) return "You are at the top. You can only scroll down."
  if (start.value) return "You are at the bottom. You can only scroll up."
  return "All messages fit in the viewport."
})
</script>

<template>
  <CardFooter :sx="styles.scrollStateFooterCardFooter">{{ status }}</CardFooter>
</template>
