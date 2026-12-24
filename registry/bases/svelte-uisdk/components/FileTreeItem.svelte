<script lang="ts" module>
  export type FileTreeEntry =
    | { name: string }
    | { name: string; items: FileTreeEntry[] }
</script>

<script lang="ts">
  /** One entry of `collapsible-file-tree`'s tree: a folder that opens on its entries, or a file. */
  import FileTreeItem from "./FileTreeItem.svelte"

  import IconPlaceholder from "../../../icons/IconPlaceholder.svelte"
  import { Button } from "../ui/button"
  import { fileTree } from "../../../styles/file-tree.styles"
  import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
  } from "../ui/collapsible"

  let {
    item,
    folderIcon = "FolderIcon",
    fileIcon = "FileIcon",
  }: {
    item: FileTreeEntry
    folderIcon?: string | undefined
    fileIcon?: string | undefined
  } = $props()

  // The Hugeicons names, which upstream's two copies of the tree draw differently.
</script>

{#if "items" in item}
  <Collapsible>
    <CollapsibleTrigger>
      {#snippet asChild(props)}
        <Button
          {...props()}
          class={props().class}
          style={props().style}
          variant="ghost"
          size="sm"
          sx={fileTree.folder}
        >
          <IconPlaceholder
            lucide="ChevronRightIcon"
            tabler="IconChevronRight"
            hugeicons="ArrowRight01Icon"
            phosphor="CaretRightIcon"
            remixicon="RiArrowRightSLine"
            sx={fileTree.chevron}
          />
          {#if folderIcon === "Folder01Icon"}
            <IconPlaceholder
              lucide="FolderIcon"
              tabler="IconFolder"
              hugeicons="Folder01Icon"
              phosphor="FolderIcon"
              remixicon="RiFolderLine"
            />
          {:else}
            <IconPlaceholder
              lucide="FolderIcon"
              tabler="IconFolder"
              hugeicons="FolderIcon"
              phosphor="FolderIcon"
              remixicon="RiFolderLine"
            />
          {/if}
          {item.name}
        </Button>
      {/snippet}
    </CollapsibleTrigger>
    <CollapsibleContent sx={fileTree.content}>
      <div sx={fileTree.entries}>
        {#each item.items as child (child.name)}
          <FileTreeItem item={child} {folderIcon} {fileIcon} />
        {/each}
      </div>
    </CollapsibleContent>
  </Collapsible>
{:else}
  <Button variant="link" size="sm" sx={fileTree.file}>
    {#if fileIcon === "File01Icon"}
      <IconPlaceholder
        lucide="FileIcon"
        tabler="IconFile"
        hugeicons="File01Icon"
        phosphor="FileIcon"
        remixicon="RiFileLine"
      />
    {:else}
      <IconPlaceholder
        lucide="FileIcon"
        tabler="IconFile"
        hugeicons="FileIcon"
        phosphor="FileIcon"
        remixicon="RiFileLine"
      />
    {/if}
    <span>
      {item.name}
    </span>
  </Button>
{/if}
