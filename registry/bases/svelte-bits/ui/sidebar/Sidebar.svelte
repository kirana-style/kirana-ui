<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { sidebar } from "../../../../styles/sidebar.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
  } from "../sheet"
  import { useSidebar } from "./context"

  let {
    side = "left",
    variant = "sidebar",
    collapsible = "offcanvas",
    mobileTitle,
    mobileDescription,
    dir,
    class: className,
    children,
    ...rest
  }: {
    side?: "left" | "right" | undefined
    variant?: "sidebar" | "floating" | "inset" | undefined
    collapsible?: "offcanvas" | "icon" | "none" | undefined
    /** The hidden title of the sheet the sidebar is on a narrow screen: "Sidebar". */
    mobileTitle?: string | undefined
    /** That sheet's description: "Displays the mobile sidebar." */
    mobileDescription?: string | undefined
    dir?: "ltr" | "rtl" | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const ctx = useSidebar()
  const labels = useLabels("sidebar")
</script>

{#if collapsible === "none"}
  <div data-slot="sidebar" {...rest} class={className} sx={sidebar.static}>
    {@render children?.()}
  </div>
{:else if ctx.isMobile}
  <Sheet
    open={ctx.openMobile}
    {...rest}
    onOpenChange={(details: { open: boolean }) =>
      ctx.setOpenMobile(details.open)
    }
  >
    <SheetContent
      {dir}
      data-sidebar="sidebar"
      data-slot="sidebar"
      data-mobile="true"
      sx={sidebar.mobile}
      {side}
      showCloseButton={false}
    >
      <SheetHeader sx={visuallyHidden}>
        <SheetTitle>{mobileTitle ?? labels().mobileTitle}</SheetTitle>
        <SheetDescription>
          {mobileDescription ?? labels().mobileDescription}
        </SheetDescription>
      </SheetHeader>
      <div sx={sidebar.mobileInner}>
        {@render children?.()}
      </div>
    </SheetContent>
  </Sheet>
{:else}
  <div
    data-state={ctx.state}
    data-collapsible={ctx.state === "collapsed" ? collapsible : ""}
    data-variant={variant}
    data-side={side}
    data-slot="sidebar"
    sx={sidebar.root}
  >
    <!-- Holds the room the fixed panel takes on the page. -->
    <div
      data-slot="sidebar-gap"
      sx={[
        sidebar.gap,
        (variant === "floating" || variant === "inset") && sidebar.gapPadded,
      ]}
    ></div>
    <div
      data-slot="sidebar-container"
      data-side={side}
      {dir}
      {...rest}
      class={className}
      sx={[
        sidebar.container,
        (variant === "floating" || variant === "inset") &&
          sidebar.containerPadded,
      ]}
    >
      <div data-sidebar="sidebar" data-slot="sidebar-inner" sx={sidebar.inner}>
        {@render children?.()}
      </div>
    </div>
  </div>
{/if}
