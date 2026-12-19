<script lang="ts">
  import { Field, FieldError, FieldLabel } from "../field"
  import { Input } from "../input"
  import { useChecks, useValue } from "./context.svelte"
  import type { ElementProps } from "./context.svelte"

  let { props, bindings, emit }: ElementProps<"Input"> = $props()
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

  function blur() {
    field.on("blur")
    emit("blur")
  }
</script>

<Field data-invalid={field.error ? true : undefined}>
  <FieldLabel for={id}>{props.label}</FieldLabel>
  <Input
    {id}
    name={props.name}
    type={props.type ?? "text"}
    placeholder={props.placeholder ?? undefined}
    bind:value={() => text.value, change}
    aria-invalid={field.error ? true : undefined}
    onkeydown={(event: KeyboardEvent) => {
      if (event.key === "Enter") emit("submit")
    }}
    onfocus={() => emit("focus")}
    onblur={blur}
  />
  {#if field.error}
    <FieldError>{field.error}</FieldError>
  {/if}
</Field>
