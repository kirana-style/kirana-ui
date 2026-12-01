<script lang="ts">
  /** The scroller's state as four chips, read from `useMessageScrollerScrollable()`. */
  import { css } from "@kirana-style/core"
  import { useMessageScrollerScrollable } from "../../ui/message-scroller"
  import { radius, theme } from "../../../../core/tokens"
  import { fontSize, lineHeight, space, spacing } from "../../../../core/scales"

  const styles = {
    pointerEventsNoneAbsolut: css({
      pointerEvents: "none",
      position: "absolute",
      left: space[3],
      right: space[3],
      top: space[3],
      zIndex: 10,
      display: "flex",
      flexWrap: "wrap",
      gap: spacing(1.5),
    }),
    roundedFullBorderBgBackg: css({
      borderRadius: radius.full,
      borderWidth: "1px",
      borderColor: { base: theme.border, '[data-on="true"]': "transparent" },
      backgroundColor: {
        base: theme.background,
        '[data-on="true"]': theme.primary,
      },
      paddingInline: space[2],
      paddingBlock: spacing(0.5),
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
      color: {
        base: theme.mutedForeground,
        '[data-on="true"]': theme.primaryForeground,
      },
    }),
  }

  const scrollable = useMessageScrollerScrollable()
  const states = $derived([
    { label: "At top", on: !scrollable.start },
    { label: "At bottom", on: !scrollable.end },
    { label: "Older above", on: scrollable.start },
    { label: "Newer below", on: scrollable.end },
  ])
</script>

<div sx={styles.pointerEventsNoneAbsolut}>
  {#each states as state (state.label)}
    <span data-on={state.on} sx={styles.roundedFullBorderBgBackg}>
      {state.label}
    </span>
  {/each}
</div>
