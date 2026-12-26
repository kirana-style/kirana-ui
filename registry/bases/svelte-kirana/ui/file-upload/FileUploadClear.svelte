<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { FileUpload } from "@kirana-ui/svelte/file-upload"

  import type { button } from "../../../../styles/button.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  /** A Button that removes every file: hidden while there is none. */
  let {
    variant = "ghost",
    size = "sm",
    label,
    class: className,
    children,
    ...rest
  }: {
    variant?: ButtonVariants["variant"] | undefined
    size?: ButtonVariants["size"] | undefined
    /**
     * Its name, which a screen reader announces: "Remove all". The primitive names the button so in
     * English whatever it shows; this name, given over the primitive's, is the one a project
     * translates.
     */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("fileUpload")
</script>

<FileUpload.Clear
  data-slot="file-upload-clear"
  aria-label={label ?? labels().clear}
  {...rest}
>
  {#snippet child({ props })}
    <Button {...props} {variant} {size} sx={[className as Sx]}>
      {@render children?.()}
    </Button>
  {/snippet}
</FileUpload.Clear>
