<!-- Controls whose value is their owner's, which may refuse a change: a toggle group, an accordion
     and a slider, each given `value` with `onValueChange`, and a button per control that sets its
     value from outside. `ui` holds one base's parts; `accept` says whether a change is taken. -->
<script lang="ts">
  // The parts of one base, by their export names.
  // oxlint-disable-next-line typescript/no-explicit-any
  let {
    ui,
    accept,
  }: {
    // oxlint-disable-next-line typescript/no-explicit-any
    ui: Record<string, any>
    accept: (control: string, value: unknown) => boolean
  } = $props()

  let pressed = $state<string[]>(["a"])
  let open = $state<string[]>(["one"])
  let amount = $state(40)
</script>

<ui.ToggleGroup
  value={pressed}
  onValueChange={(details: { value: string[] }) => {
    if (accept("toggle-group", details.value)) pressed = details.value
  }}
>
  <ui.ToggleGroupItem value="a" aria-label="A">A</ui.ToggleGroupItem>
  <ui.ToggleGroupItem value="b" aria-label="B">B</ui.ToggleGroupItem>
</ui.ToggleGroup>
<button type="button" data-testid="press-b" onclick={() => (pressed = ["b"])}>
  Press B
</button>

{#if ui.Accordion}
  <ui.Accordion
    value={open}
    onValueChange={(details: { value: string[] }) => {
      if (accept("accordion", details.value)) open = details.value
    }}
  >
    <ui.AccordionItem value="one">
      <ui.AccordionTrigger>One</ui.AccordionTrigger>
      <ui.AccordionContent>The first</ui.AccordionContent>
    </ui.AccordionItem>
  </ui.Accordion>
  <button type="button" data-testid="open-one" onclick={() => (open = ["one"])}>
    Open one
  </button>
{/if}

{#if ui.Slider}
  <ui.Slider
    aria-label="Amount"
    value={amount}
    onValueChange={(details: { value: number }) => {
      if (accept("slider", details.value)) amount = details.value
    }}
  />
  <button type="button" data-testid="set-amount" onclick={() => (amount = 70)}>
    Seventy
  </button>
  <output data-testid="amount">{amount}</output>
{/if}
