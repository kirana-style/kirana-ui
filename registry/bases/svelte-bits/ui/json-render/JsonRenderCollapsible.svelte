<script lang="ts">
  import { untrack } from "svelte"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import { jsonRender } from "../../../../styles/json-render.styles"
  import { Button } from "../button"
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
  } from "../collapsible"
  import type { ElementProps } from "./context.svelte"

  let { props, children }: ElementProps<"Collapsible"> = $props()
  let open = $state(untrack(() => props.defaultOpen ?? false))
</script>

<Collapsible
  {open}
  onOpenChange={(details: { open: boolean }) => (open = details.open)}
>
  <CollapsibleTrigger>
    {#snippet asChild(trigger)}
      <Button
        {...trigger()}
        class={trigger().class}
        style={trigger().style}
        type="button"
        variant="outline"
        sx={jsonRender.collapsibleTrigger}
      >
        {props.title}
        <IconPlaceholder
          lucide="ChevronsUpDownIcon"
          tabler="IconSelector"
          hugeicons="UnfoldMoreIcon"
          phosphor="CaretUpDownIcon"
          remixicon="RiArrowUpDownLine"
        />
      </Button>
    {/snippet}
  </CollapsibleTrigger>
  <CollapsibleContent sx={jsonRender.collapsibleContent}>
    {@render children?.()}
  </CollapsibleContent>
</Collapsible>
