<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { FileUpload } from "@kirana-ui/svelte/file-upload"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import type { button } from "../../../../styles/button.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"
  import { useFileUploadEntry } from "./context"

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  /**
   * A ghost icon Button that removes its file. Without children it draws a cross, named `label`, or
   * "Remove" and the file's name.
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

  const entry = useFileUploadEntry()
  const labels = useLabels("fileUpload")
  const name = $derived.by(() => {
    if (children !== undefined) return undefined
    const current = entry?.()
    return label ?? (current ? labels().remove(current.file.name) : undefined)
  })
</script>

<FileUpload.ItemRemove
  data-slot="file-upload-item-remove"
  aria-label={name}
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
