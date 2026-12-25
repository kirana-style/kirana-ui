<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { MessageScroller } from "@kirana-ui/svelte/message-scroller"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import type { button } from "../../../../styles/button.styles"
  import { messageScroller } from "../../../../styles/message-scroller.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { Button } from "../button"
  import type { MessageScrollerButtonDirection } from "./context"

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  /**
   * Goes to the newest message (`direction` "end") or to the first ("start"), drawn as a Button.
   * It writes upstream's `data-direction` (`start` or `end`) and `data-active` (`"true"` while
   * there is more to scroll to its way, `"false"` otherwise), which the style reads, over the
   * primitive's own. Its default content is an arrow and a label for assistive technology.
   */
  let {
    direction = "end",
    variant = "secondary",
    size = "icon-sm",
    class: className,
    children,
    ...rest
  }: {
    direction?: MessageScrollerButtonDirection | undefined
    variant?: ButtonVariants["variant"] | undefined
    size?: ButtonVariants["size"] | undefined
    behavior?: ScrollBehavior | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<MessageScroller.Button
  data-slot="message-scroller-button"
  data-variant={variant}
  data-size={size}
  direction={direction === "start" ? "top" : "bottom"}
  {...rest}
>
  {#snippet child({ props, state })}
    <Button
      {...props}
      data-direction={direction}
      data-active={state.active === true ? "true" : "false"}
      {variant}
      {size}
      sx={[messageScroller.button, className as Sx]}
    >
      {#if children}
        {@render children()}
      {:else}
        <IconPlaceholder
          lucide="ArrowDownIcon"
          tabler="IconArrowDown"
          hugeicons="ArrowDown02Icon"
          phosphor="ArrowDownIcon"
          remixicon="RiArrowDownLine"
        />
        <span sx={visuallyHidden}>
          {direction === "end" ? "Scroll to end" : "Scroll to start"}
        </span>
      {/if}
    </Button>
  {/snippet}
</MessageScroller.Button>
