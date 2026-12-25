<script lang="ts">
  import type { Snippet } from "svelte"
  import { Menubar } from "bits-ui"

  /**
   * One of the bar's menus: Bits UI's, whose open state the bar keeps (its `value` names it there).
   * `onOpenChange` gets `{ open }`, as Svelte's other parts report. It renders no element.
   */
  let {
    value,
    onOpenChange,
    children,
    ...rest
  }: {
    value?: string | undefined
    onOpenChange?: ((details: { open: boolean }) => void) | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<!-- Closed, the popup leaves the page, as Base UI's does; Bits keeps it while its exit runs. -->
<Menubar.Menu
  {...value === undefined ? {} : { value }}
  {...rest}
  onOpenChange={(open: boolean) => onOpenChange?.({ open })}
>
  {@render children?.()}
</Menubar.Menu>
