<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import type { PropsFn } from "../../../../lib/svelte/as-child"

  import { Primitive } from "@kirana-ui/svelte/primitive"
  import { propsFn } from "../../../../lib/svelte/as-child"

  import { sidebar } from "../../../../styles/sidebar.styles"
  import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip"
  import { useSidebar } from "./context"

  let {
    asChild: child,
    isActive = false,
    variant = "default",
    size = "default",
    tooltip,
    class: className,
    children,
    ...rest
  }: {
    isActive?: boolean | undefined
    /** A label shown beside the button while the sidebar is collapsed to its icons. */
    tooltip?:
      | string
      | { children: string; hidden?: boolean | undefined }
      | undefined
    variant?: "default" | "outline" | undefined
    size?: "default" | "sm" | "lg" | undefined
    /** `asChild`, as Ark UI's Svelte parts take it: the element given takes the button's props. */
    asChild?: Snippet<[PropsFn<"button">]> | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const ctx = useSidebar()

  const label = $derived.by(() =>
    typeof tooltip === "string" ? { children: tooltip } : tooltip
  )

  const VARIANTS = { default: null, outline: sidebar.menuButtonOutline }
  const SIZES = {
    default: sidebar.menuButtonDefault,
    sm: sidebar.menuButtonSm,
    lg: sidebar.menuButtonLg,
  }
</script>

<!-- `asChild` (Ark UI's, given the props as a function) as the primitive's `child`. -->
{#snippet composed({ props }: { props: Record<string, unknown> })}
  {@render child?.(propsFn(props))}
{/snippet}

{#if label}
  <Tooltip disabled={ctx.state !== "collapsed" || ctx.isMobile || label.hidden}>
    <TooltipTrigger>
      {#snippet asChild(props)}
        <Primitive
          {...props()}
          class={props().class}
          style={props().style}
          as="button"
          data-slot="sidebar-menu-button"
          data-sidebar="menu-button"
          data-size={size}
          data-active={isActive ? "" : undefined}
          {...rest}
          sx={[
            sidebar.menuButton,
            VARIANTS[variant],
            SIZES[size],
            className as Sx,
          ]}
          child={child && composed}
        >
          {@render children?.()}
        </Primitive>
      {/snippet}
    </TooltipTrigger>
    <TooltipContent side="right" align="center">
      {label.children}
    </TooltipContent>
  </Tooltip>
{:else}
  <Primitive
    as="button"
    data-slot="sidebar-menu-button"
    data-sidebar="menu-button"
    data-size={size}
    data-active={isActive ? "" : undefined}
    {...rest}
    sx={[sidebar.menuButton, VARIANTS[variant], SIZES[size], className as Sx]}
    child={child && composed}
  >
    {@render children?.()}
  </Primitive>
{/if}
