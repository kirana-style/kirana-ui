<script lang="ts">
  import { Field, FieldError, FieldLabel } from "../field"
  import { Textarea } from "../textarea"
  import { useChecks, useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings }: ElementProps<"Textarea"> = $props()
  const id = $props.id()
  const text = useValue(
    () => props.value,
    () => bindings?.value,
    () => ""
  )
  const field = useChecks(
    () => bindings?.value,
    () => props.checks,
    () => props.validateOn,
    "blur"
  )

  function change(next: string | number | undefined) {
    text.set(next === undefined ? "" : String(next))
    field.on("change")
  }
</script>

<Field data-invalid={field.error ? true : undefined}>
  <FieldLabel for={id}>{props.label}</FieldLabel>
  <Textarea
    {id}
    name={props.name}
    rows={props.rows ?? 3}
    placeholder={props.placeholder ?? undefined}
    bind:value={() => text.value, change}
    aria-invalid={field.error ? true : undefined}
    onblur={() => field.on("blur")}
  />
  {#if field.error}
    <FieldError>{field.error}</FieldError>
  {/if}
</Field>
