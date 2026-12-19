<script lang="ts">
  import { initials } from "../../../../lib/json-render"
  import { Avatar, AvatarFallback, AvatarImage } from "../avatar"
  import type { ElementProps } from "./context.svelte"

  let { props }: ElementProps<"Avatar"> = $props()

  const SIZES = { sm: "sm", md: "default", lg: "lg" } as const
</script>

<Avatar size={SIZES[props.size ?? "md"]}>
  {#if props.src}
    <AvatarImage src={props.src} alt={props.name} />
  {/if}
  <AvatarFallback>{initials(props.name)}</AvatarFallback>
</Avatar>
