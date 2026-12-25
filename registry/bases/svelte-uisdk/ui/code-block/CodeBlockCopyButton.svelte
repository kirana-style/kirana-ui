<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import { onDestroy } from "svelte"
  import type { ClassValue } from "svelte/elements"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
  import type { button } from "../../../../styles/button.styles"
  import { codeBlock } from "../../../../styles/code-block.styles"
  import { visuallyHidden } from "../../../../styles/visually-hidden.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import { Button } from "../button"

  let {
    value,
    variant = "ghost",
    size = "icon-xs",
    copyLabel,
    copiedLabel,
    class: className,
    ...rest
  }: {
    value: string
    variant?: ButtonVariants["variant"] | undefined
    size?: ButtonVariants["size"] | undefined
    /** The button's name, which a screen reader announces: "Copy". */
    copyLabel?: string | undefined
    /** Its name once the code is copied, also announced as it happens: "Copied". */
    copiedLabel?: string | undefined
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

  const labels = useLabels("codeBlock")

  let copied = $state(false)
  let timeout: ReturnType<typeof setTimeout> | undefined
  onDestroy(() => clearTimeout(timeout))

  function copy() {
    navigator.clipboard
      .writeText(value)
      .then(() => {
        copied = true
        clearTimeout(timeout)
        timeout = setTimeout(() => (copied = false), 2000)
      })
      .catch(() => {})
  }
</script>

<Button
  data-slot="code-block-copy-button"
  data-copied={copied || undefined}
  {variant}
  {size}
  aria-label={
    copied ? (copiedLabel ?? labels().copied) : (copyLabel ?? labels().copy)
  }
  sx={[codeBlock.copyButton, className as Sx]}
  {...rest}
  onclick={copy}
>
  {#if copied}
    <IconPlaceholder
      lucide="CheckIcon"
      tabler="IconCheck"
      hugeicons="Tick02Icon"
      phosphor="CheckIcon"
      remixicon="RiCheckLine"
    />
  {:else}
    <IconPlaceholder
      lucide="CopyIcon"
      tabler="IconCopy"
      hugeicons="Copy01Icon"
      phosphor="CopyIcon"
      remixicon="RiFileCopyLine"
    />
  {/if}
</Button>
<span aria-live="polite" sx={visuallyHidden}>
  {copied ? (copiedLabel ?? labels().copied) : ""}
</span>
