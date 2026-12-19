<script lang="ts">
  import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
  } from "../accordion"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Accordion"> = $props()
</script>

<Accordion multiple={props.type === "multiple"}>
  {#each props.items ?? [] as item, index (index)}
    <AccordionItem value={`item-${index}`}>
      <AccordionTrigger>{item.title}</AccordionTrigger>
      <AccordionContent>{item.content}</AccordionContent>
    </AccordionItem>
  {/each}
</Accordion>
