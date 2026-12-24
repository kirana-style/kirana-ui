/** One entry of `collapsible-file-tree`'s tree: a folder that opens on its entries, or a file. */
import { props as styleProps } from "@kirana-style/core"
import { For, Show } from "solid-js"

import { Button } from "../ui/button"
import { fileTree } from "../../../styles/file-tree.styles"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible"
import { IconPlaceholder } from "../ui/icon-placeholder"
import { withDefaults } from "../../../lib/solid2/with-defaults"

export type FileTreeEntry =
  | { name: string }
  | { name: string; items: FileTreeEntry[] }

// The Hugeicons names, which upstream's two copies of the tree draw differently.
export function FileTreeItem(props: {
  item: FileTreeEntry
  folderIcon?: string | undefined
  fileIcon?: string | undefined
}) {
  const merged = withDefaults(
    { folderIcon: "FolderIcon", fileIcon: "FileIcon" },
    props
  )
  const item = () => merged.item
  return "items" in item() ? (
    <Collapsible>
      <CollapsibleTrigger
        asChild={(childProps) => (
          <Button
            {...childProps()}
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
              {...styleProps(fileTree.chevron)}
            />
            <Show
              when={merged.folderIcon === "Folder01Icon"}
              fallback={
                <IconPlaceholder
                  lucide="FolderIcon"
                  tabler="IconFolder"
                  hugeicons="FolderIcon"
                  phosphor="FolderIcon"
                  remixicon="RiFolderLine"
                />
              }
            >
              <IconPlaceholder
                lucide="FolderIcon"
                tabler="IconFolder"
                hugeicons="Folder01Icon"
                phosphor="FolderIcon"
                remixicon="RiFolderLine"
              />
            </Show>
            {item().name}
          </Button>
        )}
      />
      <CollapsibleContent sx={fileTree.content}>
        <div sx={fileTree.entries}>
          <For each={(item() as { items: FileTreeEntry[] }).items}>
            {(child) => (
              <FileTreeItem
                item={child}
                folderIcon={merged.folderIcon}
                fileIcon={merged.fileIcon}
              />
            )}
          </For>
        </div>
      </CollapsibleContent>
    </Collapsible>
  ) : (
    <Button variant="link" size="sm" sx={fileTree.file}>
      <Show
        when={merged.fileIcon === "File01Icon"}
        fallback={
          <IconPlaceholder
            lucide="FileIcon"
            tabler="IconFile"
            hugeicons="FileIcon"
            phosphor="FileIcon"
            remixicon="RiFileLine"
          />
        }
      >
        <IconPlaceholder
          lucide="FileIcon"
          tabler="IconFile"
          hugeicons="File01Icon"
          phosphor="FileIcon"
          remixicon="RiFileLine"
        />
      </Show>
      <span>{item().name}</span>
    </Button>
  )
}
