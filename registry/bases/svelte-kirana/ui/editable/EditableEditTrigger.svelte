<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"
  import { Editable } from "@kirana-ui/svelte/editable"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import type { button } from "../../../../styles/button.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  let {
    variant = "ghost",
    size = "icon-sm",
    label,
    class: className,
    children,
    ...rest
  }: {
    variant?: ButtonVariants["variant"] | undefined
    size?: ButtonVariants["size"] | undefined
    /** Its name while it draws its icon, which a screen reader announces: "Edit". */
    label?: string | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("editable")
</script>

<!-- Starts an edit: a ghost icon button with a pencil unless given children. -->
<Editable.EditTrigger
  data-slot="editable-edit-trigger"
  aria-label={children ? undefined : (label ?? labels().edit)}
  {...rest}
>
  {#snippet child({ props })}
    <Button {...props} {variant} {size} sx={[className as Sx]}>
      {#if children}
        {@render children()}
      {:else}
        <IconPlaceholder
          lucide="PencilIcon"
          tabler="IconPencil"
          hugeicons="EditIcon"
          phosphor="PencilIcon"
          remixicon="RiPencilLine"
        />
      {/if}
    </Button>
  {/snippet}
</Editable.EditTrigger>
