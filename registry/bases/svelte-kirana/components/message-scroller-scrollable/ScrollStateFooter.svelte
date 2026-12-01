<script lang="ts">
  /** Where the reader can scroll, read from `useMessageScrollerScrollable()`. */
  import { css } from "@kirana-style/core"
  import { CardFooter } from "../../ui/card"
  import { useMessageScrollerScrollable } from "../../ui/message-scroller"
  import { theme } from "../../../../core/tokens"
  import { fontSize, lineHeight } from "../../../../core/scales"
  import { cardCtx } from "../../../../core/context"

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

  const scrollable = useMessageScrollerScrollable()

  function getScrollStatus({ start, end }: { start: boolean; end: boolean }) {
    if (start && end) {
      return "You can scroll both ways."
    }

    if (end) {
      return "You are at the top. You can only scroll down."
    }

    if (start) {
      return "You are at the bottom. You can only scroll up."
    }

    return "All messages fit in the viewport."
  }

  const status = $derived(
    getScrollStatus({ start: scrollable.start, end: scrollable.end })
  )
</script>

<CardFooter sx={styles.scrollStateFooterCardFooter}>{status}</CardFooter>
