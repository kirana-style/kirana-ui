<script lang="ts">
  import { css } from "@kirana-style/core"
  import { Button } from "../ui/button"
  import { fontSize, lineHeight, space } from "../../../core/scales"
  import { theme } from "../../../core/tokens"
  import { shimmerCtx } from "../../../core/context"
  import { page } from "../../../styles/page.styles"
  import { shimmer, shimmerOnce } from "../../../styles/shimmer.styles"

  const styles = {
    stack: css({
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: space[4],
    }),
    // `text-sm text-muted-foreground shimmer-duration-1100`
    text: css({
      fontSize: fontSize.sm,
      lineHeight: lineHeight.sm,
      color: theme.mutedForeground,
      [shimmerCtx.duration]: "1100ms",
    }),
  }

  let key = $state(0)
</script>

<div sx={page.example}>
  <div sx={styles.stack}>
    {#key key}
      <p sx={[shimmer, styles.text, shimmerOnce]}>
        Generating response&hellip;
      </p>
    {/key}
    <Button variant="outline" size="sm" onclick={() => (key += 1)}>
      Replay
    </Button>
  </div>
</div>
