<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { Snippet } from "svelte"

  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { command } from "../../../../styles/command.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
  } from "../dialog"

  let {
    title,
    description,
    showCloseButton = false,
    class: className,
    children,
    ...rest
  }: {
    title?: string | undefined
    description?: string | undefined
    showCloseButton?: boolean | undefined
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const labels = useLabels("command")
</script>

<Dialog {...rest}>
  <DialogHeader sx={visuallyHidden}>
    <DialogTitle>
      {title ?? labels().title}
    </DialogTitle>
    <DialogDescription>
      {description ?? labels().description}
    </DialogDescription>
  </DialogHeader>
  <DialogContent sx={[command.dialog, className as Sx]} {showCloseButton}>
    {@render children?.()}
  </DialogContent>
</Dialog>
