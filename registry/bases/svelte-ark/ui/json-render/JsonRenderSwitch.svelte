<script lang="ts">
  import { Field, FieldError, FieldLabel } from "../field"
  import { Switch } from "../switch"
  import { useChecks, useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"Switch"> = $props()
  const id = $props.id()
  const state = useValue(
    () => props.checked,
    () => bindings?.checked,
    () => false
  )
  const field = useChecks(
    () => bindings?.checked,
    () => props.checks,
    () => props.validateOn,
    "change"
  )

  function change(next: boolean | "indeterminate") {
    state.set(next === true)
    field.on("change")
    emit("change")
  }
</script>

<Field orientation="horizontal" data-invalid={field.error ? true : undefined}>
  <FieldLabel for={id}>{props.label}</FieldLabel>
  <Switch
    {id}
    name={props.name}
    checked={state.value}
    aria-invalid={field.error ? true : undefined}
    onCheckedChange={(details: { checked: boolean | "indeterminate" }) =>
      change(details.checked)
    }
  />
  {#if field.error}
    <FieldError>{field.error}</FieldError>
  {/if}
</Field>
