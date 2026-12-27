<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { ComponentProps, Snippet } from "svelte"
  import { FileUpload } from "@kirana-ui/svelte/file-upload"

  import { fileUpload } from "../../../../styles/file-upload.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"

  /**
   * Kirana Primitives' root: `bind:files` is the files held; the rest goes to the primitive. Each
   * file's remove button is named from the labels provider, and the words `labels` gives win over
   * the provider's.
   */
  let {
    files = $bindable(),
    labels,
    class: className,
    children,
    ...rest
  }: {
    files?: File[] | undefined
    labels?: ComponentProps<typeof FileUpload.Root>["labels"]
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const words = useLabels("fileUpload")
</script>

<FileUpload.Root
  data-slot="file-upload"
  bind:files
  labels={{ remove: words().remove, ...labels }}
  {...rest}
  sx={[fileUpload.root, className as Sx]}
>
  {@render children?.()}
</FileUpload.Root>
