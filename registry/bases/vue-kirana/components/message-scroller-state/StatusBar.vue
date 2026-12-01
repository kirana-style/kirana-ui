<script setup lang="ts">
import { css } from "@kirana-style/core"
import { computed } from "vue"

import { fontSize, lineHeight, space, spacing } from "../../../../core/scales"
import { radius, theme } from "../../../../core/tokens"
import { useMessageScrollerScrollable } from "../../ui/message-scroller"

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

/** The scroller's state as four badges, from its scrollable hook. */
const { start, end } = useMessageScrollerScrollable()

const states = computed(() => [
  { label: "At top", on: !start.value },
  { label: "At bottom", on: !end.value },
  { label: "Older above", on: start.value },
  { label: "Newer below", on: end.value },
])
</script>

<template>
  <div :sx="styles.pointerEventsNoneAbsolut">
    <span
      v-for="state in states"
      :key="state.label"
      :data-on="state.on"
      :sx="styles.roundedFullBorderBgBackg"
    >
      {{ state.label }}
    </span>
  </div>
</template>
