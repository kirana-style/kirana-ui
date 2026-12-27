<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"
  import type { ComponentProps, Snippet } from "svelte"
  import { TagsInput } from "@kirana-ui/svelte/tags-input"

  import { combobox } from "../../../../styles/combobox.styles"
  import { tagsInput } from "../../../../styles/tags-input.styles"
  import { useLabels } from "../../../../lib/svelte/labels-provider"
  import TagsInputInput from "./TagsInputInput.svelte"
  import TagsInputItem from "./TagsInputItem.svelte"

  /**
   * The field: its tags, one `TagsInputItem` for each, then its children (the input, and a clear
   * button where there is one). With no children, a bare input. `bind:value` is the tags; the rest
   * goes to Kirana Primitives' root. Each tag's remove button and the input it is edited in are
   * named from the labels provider, and the words `labels` gives win over the provider's.
   */
  let {
    value = $bindable(),
    labels,
    class: className,
    children,
    ...rest
  }: {
    value?: string[] | undefined
    labels?: ComponentProps<typeof TagsInput.Root>["labels"]
    class?: ClassValue | null | undefined
    children?: Snippet | undefined
    [attribute: string]: unknown
  } = $props()

  const words = useLabels("tagsInput")
</script>

<TagsInput.Root
  data-slot="tags-input"
  bind:value
  labels={{ remove: words().remove, edit: words().edit, ...labels }}
  {...rest}
  sx={[combobox.chips, tagsInput.root, className as Sx]}
>
  <TagsInput.List data-slot="tags-input-list" sx={combobox.contents}>
    <TagsInput.Items>
      {#snippet children(entry)}
        <TagsInputItem {entry} />
      {/snippet}
    </TagsInput.Items>
  </TagsInput.List>
  {#if children}
    {@render children()}
  {:else}
    <TagsInputInput />
  {/if}
</TagsInput.Root>
