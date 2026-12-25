<script setup lang="ts">
import { css } from "@kirana-style/core"
import { fontSize, fontWeight, lineHeight } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  div: css({
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
    fontWeight: fontWeight.semibold,
  }),
}
</script>

<template>
  <div :sx="page.example">
    <div :sx="styles.div">Are you absolutely sure?</div>
  </div>
</template>
