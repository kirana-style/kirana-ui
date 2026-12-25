<script setup lang="ts">
import { css, keyframes } from "@kirana-style/core"
import { ref } from "vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import {
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../../ui/trace"

// Tailwind's `spin`.
const spin = keyframes({ to: { transform: "rotate(360deg)" } })

const styles = {
  reasoningRowIconPlaceholder: css({
    animationDuration: "1s",
    animationIterationCount: "infinite",
    animationName: spin,
    animationTimingFunction: "linear",
  }),
  reasoningRowTraceCollapsibleContent: css({
    whiteSpace: { "*": null, base: "pre-wrap" },
  }),
}

/** A reasoning step: open while it runs, then as the reader leaves it. */
const { text, running } = defineProps<{ text: string; running: boolean }>()
const open = ref<boolean>()
</script>

<template>
  <TraceCollapsible
    :open="open ?? running"
    @update:open="(value: boolean) => (open = value)"
  >
    <TraceCollapsibleTrigger>
      <TraceLine :status="running ? 'running' : undefined">
        <TraceIcon>
          <IconPlaceholder
            v-if="running"
            lucide="LoaderCircleIcon"
            tabler="IconLoader2"
            hugeicons="Loading03Icon"
            phosphor="CircleNotchIcon"
            remixicon="RiLoader4Line"
            :sx="styles.reasoningRowIconPlaceholder"
          />
          <IconPlaceholder
            v-else
            lucide="CircleCheckIcon"
            tabler="IconCircleCheckFilled"
            hugeicons="CheckmarkCircle01Icon"
            phosphor="CheckCircleIcon"
            remixicon="RiCheckboxCircleFill"
          />
        </TraceIcon>
        <TraceTitle>{{ running ? "Thinking" : "Thought" }}</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent :sx="styles.reasoningRowTraceCollapsibleContent">
      {{ text }}
    </TraceCollapsibleContent>
  </TraceCollapsible>
</template>
