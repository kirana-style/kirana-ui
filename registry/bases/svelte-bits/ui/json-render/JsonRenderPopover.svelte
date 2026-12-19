<script lang="ts">
  import { Button } from "../button"
  import { Popover, PopoverContent, PopoverTrigger } from "../popover"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Popover"> = $props()
</script>

<Popover>
  <PopoverTrigger>
    {#snippet asChild(trigger)}
      <Button {...trigger()} type="button" variant="outline">
        {props.trigger}
      </Button>
    {/snippet}
  </PopoverTrigger>
  <PopoverContent>{props.content}</PopoverContent>
</Popover>
