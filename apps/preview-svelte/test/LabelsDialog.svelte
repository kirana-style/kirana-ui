<!-- An open dialog of one base, inside up to two labels providers: `outer`, and `inner` within
     it. `ui` holds the base's dialog parts; `closeLabel` is given to the part that draws the close
     button when it is set. The icon library's context is the preview page's (`Host.svelte`). -->
<script lang="ts">
  import { setContext } from "svelte"

  import type { LabelOverrides } from "@workspace/registry/lib/labels.ts"
  import { LabelsProvider } from "@workspace/registry/lib/svelte/labels-provider.ts"
  import { ICON_LIBRARY } from "@workspace/registry/icons/svelte.ts"
  import type { IconLibraryContext } from "@workspace/registry/icons/svelte.ts"

  import { design } from "../src/design.svelte"

  let {
    ui,
    closeLabel,
    outer,
    inner,
  }: {
    // The parts of one base, by their export names.
    // oxlint-disable-next-line typescript/no-explicit-any
    ui: Record<string, any>
    closeLabel?: string | undefined
    outer?: LabelOverrides | undefined
    inner?: LabelOverrides | undefined
  } = $props()

  setContext<IconLibraryContext>(
    ICON_LIBRARY,
    () => design.current.system.iconLibrary
  )

  const own = $derived(closeLabel === undefined ? {} : { closeLabel })
</script>

{#snippet dialog()}
  <ui.Dialog open>
    <ui.DialogContent {...own}>
      <ui.DialogTitle>Settings</ui.DialogTitle>
    </ui.DialogContent>
  </ui.Dialog>
{/snippet}

{#if outer}
  <LabelsProvider labels={outer}>
    {#if inner}
      <LabelsProvider labels={inner}>
        {@render dialog()}
      </LabelsProvider>
    {:else}
      {@render dialog()}
    {/if}
  </LabelsProvider>
{:else}
  {@render dialog()}
{/if}
