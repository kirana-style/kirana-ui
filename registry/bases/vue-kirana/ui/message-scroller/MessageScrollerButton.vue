<script setup lang="ts">
import { MessageScroller } from "@kirana-ui/vue/message-scroller"
import { useSx } from "@kirana-style/core/vue"

import IconPlaceholder from "../../../../icons/IconPlaceholder.vue"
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
 * reads. Its default content is an arrow and a label for assistive technology.
 */
const {
  direction = "end",
  variant = "secondary",
  size = "icon-sm",
} = defineProps<{
  direction?: MessageScrollerButtonDirection
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
  // The primitive's button scrolls as it does, with no behaviour to choose (PF-112).
  behavior?: ScrollBehavior
}>()
const { sx, attrs } = useSx()
</script>

<template>
  <MessageScroller.Button
    data-slot="message-scroller-button"
    :data-variant="variant"
    :data-size="size"
    :direction="direction === 'start' ? 'top' : 'bottom'"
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
          direction === "end" ? "Scroll to end" : "Scroll to start"
        }}</span>
      </slot>
    </Button>
  </MessageScroller.Button>
</template>
