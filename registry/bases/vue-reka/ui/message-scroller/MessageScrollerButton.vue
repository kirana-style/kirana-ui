<script setup lang="ts">
import { MessageScroller } from "@kirana-ui/vue/message-scroller"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
import { useLabels } from "../../../../lib/vue/labels-provider"
import type { button } from "../../../../styles/button.styles"
import { messageScroller } from "../../../../styles/message-scroller.styles"
import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
import { Button } from "../button"
import type { MessageScrollerButtonDirection } from "./context"

defineOptions({ inheritAttrs: false })

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/**
 * Goes to the newest message (`direction` `"end"`) or the first (`"start"`), drawn as a Button
 * that slides in while there is more that way. The Button carries the primitive's own
 * `data-direction` (`bottom` or `top`) and `data-active` (present or absent), which the style
 * reads, and `behavior` is the primitive's. Its default content is an arrow and a label for
 * assistive technology.
 */
const {
  direction = "end",
  variant = "secondary",
  size = "icon-sm",
  behavior,
  label,
} = defineProps<{
  direction?: MessageScrollerButtonDirection | undefined
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  /** How it gets there, the primitive's own: `auto` (the default), `instant` or `smooth`. */
  behavior?: ScrollBehavior | undefined
  /** The button's hidden name, by its direction: "Scroll to end" or "Scroll to start". */
  label?: string | undefined
}>()
const { sx, attrs } = useSx()
const labels = useLabels("messageScroller")
</script>

<template>
  <MessageScroller.Button
    data-slot="message-scroller-button"
    :data-variant="variant"
    :data-size="size"
    :direction="direction === 'start' ? 'top' : 'bottom'"
    :behavior="behavior"
    v-bind="attrs"
    as-child
  >
    <Button :variant="variant" :size="size" :sx="[messageScroller.button, sx]">
      <slot>
        <IconPlaceholder
          lucide="ArrowDownIcon"
          tabler="IconArrowDown"
          hugeicons="ArrowDown02Icon"
          phosphor="ArrowDownIcon"
          remixicon="RiArrowDownLine"
        />
        <span :sx="visuallyHidden">{{
          label ??
          (direction === "end" ? labels.scrollToEnd : labels.scrollToStart)
        }}</span>
      </slot>
    </Button>
  </MessageScroller.Button>
</template>
