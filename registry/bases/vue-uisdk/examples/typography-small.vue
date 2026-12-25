<script setup lang="ts">
import { css } from "@kirana-style/core"
import { fontSize, fontWeight } from "../../../core/scales"
import { page } from "../../../styles/page.styles"

const styles = {
  small: css({
    fontSize: fontSize.sm,
    lineHeight: "1",
    fontWeight: fontWeight.medium,
  }),
}
</script>

<template>
  <div :sx="page.example">
    <small :sx="styles.small">Email address</small>
  </div>
</template>
