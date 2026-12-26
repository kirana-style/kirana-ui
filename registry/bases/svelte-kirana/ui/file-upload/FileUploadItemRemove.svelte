<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { FileUpload } from "@kirana-ui/svelte/file-upload"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import type { button } from "../../../../styles/button.styles"
  import { Button } from "../button"

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  /**
   * A ghost icon Button that removes its file. Without children it draws a cross, named `label`, or
   * by the root's `labels.remove`: "Remove" and the file's name.
   */
  let {
    variant = "ghost",
    size = "icon-xs",
    label,
    class: className,
    children,
    ...rest
  }: {
    variant?: ButtonVariants["variant"] | undefined
    size?: ButtonVariants["size"] | undefined
    /** Its name while it draws its cross, which a screen reader announces: "Remove photo.png". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()
</script>

<FileUpload.ItemRemove
  data-slot="file-upload-item-remove"
  aria-label={children === undefined ? label : undefined}
  {...rest}
>
  {#snippet child({ props })}
    <Button {...props} {variant} {size} sx={[className as Sx]}>
      {#if children}
        {@render children()}
      {:else}
        <IconPlaceholder
          lucide="XIcon"
          tabler="IconX"
          hugeicons="Cancel01Icon"
          phosphor="XIcon"
          remixicon="RiCloseLine"
        />
      {/if}
    </Button>
  {/snippet}
</FileUpload.ItemRemove>
