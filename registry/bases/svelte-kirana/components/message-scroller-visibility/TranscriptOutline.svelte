<script lang="ts">
  /**
   * The anchored turns as marks beside the transcript, the one at the top of the view
   * (`useMessageScrollerVisibility()`'s `currentAnchorId`) drawn darker; open, a list that jumps
   * to each through `useMessageScroller()`.
   */
  import { css } from "@kirana-style/core"
  import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
  } from "../../ui/hover-card"
  import {
    useMessageScroller,
    useMessageScrollerVisibility,
  } from "../../ui/message-scroller"
  import { radius, theme } from "../../../../core/tokens"
  import {
    duration,
    easing,
    fontSize,
    lineHeight,
    space,
  } from "../../../../core/scales"

  let { messages }: { messages: { id: string; text: string }[] } = $props()

  const styles = {
    transcriptOutlineButton: css({
      display: { "*": null, base: "flex" },
      height: { "*": null, base: space[9] },
      width: { "*": null, base: space[9] },
      flexDirection: { "*": null, base: "column" },
      alignItems: { "*": null, base: "center" },
      justifyContent: { "*": null, base: "center" },
      gap: { "*": null, base: space[1] },
      borderRadius: { "*": null, base: radius.md },
      transitionDuration: duration[150],
      transitionProperty:
        "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
      transitionTimingFunction: easing.inOut,
      outlineStyle: { "*": null, base: "none" },

      boxShadow: {
        ":focus-visible": `0 0 0 3px color-mix(in oklab, ${theme.ring} 50%, transparent)`,
      },
    }),
    transcriptOutlineSpan: css({
      height: { "*": null, base: space["0.5"] },
      width: { "*": null, base: space[4] },
      borderRadius: { "*": null, base: radius.full },
      backgroundColor: {
        base: `color-mix(in oklab, ${theme.mutedForeground} 40%, transparent)`,
        '[data-current="true"]': theme.foreground,
      },
    }),
    transcriptOutlineHoverCardContent: css({
      display: { "*": null, base: "flex" },
      width: { "*": null, base: space[64] },
      flexDirection: { "*": null, base: "column" },
      gap: { "*": null, base: space[1] },
      borderRadius: { "*": null, base: radius["2xl"] },
      padding: { "*": null, base: space[1] },
    }),
    transcriptOutlineButton2: css({
      display: "flex",
      minHeight: space[7],
      alignItems: "center",
      borderRadius: radius.xl,
      paddingInline: space[2],
      paddingBlock: space["1.5"],
      textAlign: "left",
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      transitionDuration: duration[150],
      transitionProperty:
        "color, background-color, border-color, outline-color, text-decoration-color, fill, stroke",
      transitionTimingFunction: easing.inOut,
      outlineStyle: "none",

      backgroundColor: {
        ":hover": theme.accent,
        ":focus-visible": theme.accent,
        '[aria-current="true"]': theme.accent,
      },
      color: {
        ":hover": theme.accentForeground,
        ":focus-visible": theme.accentForeground,
        '[aria-current="true"]': theme.accentForeground,
      },
    }),
    transcriptOutlineSpan2: css({
      WebkitLineClamp: "1",
      WebkitBoxOrient: "vertical",
      display: "-webkit-box",
      overflow: "hidden",
      minWidth: space["0"],
    }),
  }

  const { scrollToMessage } = useMessageScroller()
  const visibility = useMessageScrollerVisibility()

  function getTrimmedMessageText(text: string) {
    return text.length > 42 ? `${text.slice(0, 39)}...` : text
  }
</script>

<HoverCard>
  <HoverCardTrigger>
    {#snippet asChild(props)}
      <button
        {...props()}
        class={props().class}
        style={props().style}
        type="button"
        aria-label="Open transcript outline"
        sx={styles.transcriptOutlineButton}
      >
        {#each messages as message (message.id)}
          <span
            data-current={message.id === visibility.currentAnchorId}
            sx={styles.transcriptOutlineSpan}
          ></span>
        {/each}
      </button>
    {/snippet}
  </HoverCardTrigger>
  <HoverCardContent
    align="center"
    side="left"
    sideOffset={-28}
    sx={styles.transcriptOutlineHoverCardContent}
  >
    {#each messages as message (message.id)}
      <button
        type="button"
        aria-current={
          visibility.currentAnchorId === message.id ? "location" : undefined
        }
        sx={styles.transcriptOutlineButton2}
        onclick={() =>
          scrollToMessage(message.id, { align: "start", behavior: "smooth" })
        }
      >
        <span sx={styles.transcriptOutlineSpan2}>
          {getTrimmedMessageText(message.text)}
        </span>
      </button>
    {/each}
  </HoverCardContent>
</HoverCard>
