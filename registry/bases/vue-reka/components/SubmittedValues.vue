<script setup lang="ts">
/**
 * The values a form demo submitted, as the toast it raises shows them: Sonner's description is a
 * component here, where React's takes markup.
 */
import { css } from "@kirana-style/core"
import { space } from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"

const { value } = defineProps<{ value: unknown }>()

const styles = {
  pre: css({
    // `bg-code text-code-foreground`: upstream's site's code surface.
    backgroundColor: alpha.muted50,
    color: `light-dark(${theme.foreground}, ${theme.mutedForeground})`,
    marginTop: space[2],
    width: "320px",
    overflowX: "auto",
    borderRadius: radius.md,
    padding: space[4],
  }),
}
</script>

<template>
  <pre :sx="styles.pre"><code>{{ JSON.stringify(value, null, 2) }}</code></pre>
</template>
