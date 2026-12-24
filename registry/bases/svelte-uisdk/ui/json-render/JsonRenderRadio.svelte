<script lang="ts">
  import { Field, FieldError, FieldLabel } from "../field"
  import { RadioGroup, RadioGroupItem } from "../radio-group"
  import { useChecks, useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"Radio"> = $props()
  const id = $props.id()
  const options = $derived((props.options ?? []).map(String))
  const choice = useValue(
    () => props.value,
    () => bindings?.value,
    () => options[0] ?? ""
  )
  const field = useChecks(
    () => bindings?.value,
    () => props.checks,
    () => props.validateOn,
    "change"
  )

  function choose(next: string | null | undefined) {
    choice.set(next ?? "")
    field.on("change")
    emit("change")
  }
</script>

<Field data-invalid={field.error ? true : undefined}>
  <FieldLabel {id}>{props.label}</FieldLabel>
  <RadioGroup
    name={props.name}
    aria-labelledby={id}
    value={choice.value}
    onValueChange={(details: { value: string | null | undefined }) =>
      choose(details.value)
    }
  >
    {#each options as option, index (option)}
      <Field orientation="horizontal">
        <RadioGroupItem id={`${id}-${index}`} value={option} />
        <FieldLabel for={`${id}-${index}`}>{option}</FieldLabel>
      </Field>
    {/each}
  </RadioGroup>
  {#if field.error}
    <FieldError>{field.error}</FieldError>
  {/if}
</Field>
