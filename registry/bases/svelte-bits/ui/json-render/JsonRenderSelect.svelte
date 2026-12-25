<script lang="ts">
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Field, FieldError, FieldLabel } from "../field"
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "../select"
  import { useChecks, useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"Select"> = $props()
  const labels = useLabels("jsonRender")
  const id = $props.id()
  const options = $derived((props.options ?? []).map(String))
  const items = $derived(
    options.map((option) => ({ label: option, value: option }))
  )
  const choice = useValue(
    () => props.value,
    () => bindings?.value,
    () => ""
  )
  const field = useChecks(
    () => bindings?.value,
    () => props.checks,
    () => props.validateOn,
    "change"
  )

  function choose(next: string | string[] | null | undefined) {
    choice.set(next == null ? "" : String(next))
    field.on("change")
    emit("change")
  }
</script>

<Field data-invalid={field.error ? true : undefined}>
  <FieldLabel for={id}>{props.label}</FieldLabel>
  <Select
    name={props.name}
    {items}
    bind:value={() => choice.value || null, choose}
  >
    <SelectTrigger {id} aria-invalid={field.error ? true : undefined}>
      <SelectValue
        placeholder={props.placeholder ?? labels().selectPlaceholder}
      />
    </SelectTrigger>
    <SelectContent>
      {#each options as option (option)}
        <SelectItem value={option}>{option}</SelectItem>
      {/each}
    </SelectContent>
  </Select>
  {#if field.error}
    <FieldError>{field.error}</FieldError>
  {/if}
</Field>
