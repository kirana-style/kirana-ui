<script lang="ts">
  import { Button } from "../button"
  import type { ElementProps } from "./context.svelte"

  let { props, emit }: ElementProps<"Button"> = $props()

  const VARIANTS = {
    primary: "default",
    secondary: "secondary",
    danger: "destructive",
  } as const
</script>

<Button
  type="button"
  variant={VARIANTS[props.variant ?? "primary"]}
  disabled={props.disabled ?? false}
  onclick={() => emit("press")}
>
  {props.label}
</Button>
