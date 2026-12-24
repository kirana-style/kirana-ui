<script lang="ts">
  import type { ClassValue } from "svelte/elements"
  import { Switch } from "bits-ui"
  import { untrack } from "svelte"

  import { switchStyles } from "../../../../styles/switch.styles"

  /**
   * Bits UI's switch, taking Svelte's Ark UI parts' props: `checked`, Base UI's `defaultChecked`,
   * and `onCheckedChange` called with `{ checked }`.
   */
  let {
    defaultChecked,
    checked,
    onCheckedChange,
    disabled,
    size = "default",
    class: className,
    ...rest
  }: {
    defaultChecked?: boolean | undefined
    checked?: boolean | undefined
    onCheckedChange?: ((details: { checked: boolean }) => void) | undefined
    disabled?: boolean | undefined
    size?: "sm" | "default" | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  let own = $state(untrack(() => defaultChecked ?? false))
  const current = $derived(checked ?? own)
</script>

<Switch.Root
  {...rest}
  {disabled}
  checked={current}
  onCheckedChange={(next) => {
    own = next
    onCheckedChange?.({ checked: next })
  }}
>
  <!-- The track is a button, which a `<label for>` reaches. -->
  {#snippet child({ props })}
    <button
      {...props}
      data-slot="switch"
      data-size={size}
      class={className}
      sx={switchStyles.root}
    >
      <Switch.Thumb data-slot="switch-thumb" sx={switchStyles.thumb} />
    </button>
  {/snippet}
</Switch.Root>
