<script setup lang="ts">
import { css } from "@kirana-style/core"

import IconPlaceholder from "../../../icons/IconPlaceholder.vue"
import { containerSize } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import {
  Tree,
  TreeGroup,
  TreeItem,
  TreeItemContent,
  TreeItemText,
} from "../ui/tree"

const styles = {
  tree: css({ maxWidth: containerSize.xs }),
}
</script>

<template>
  <div :sx="page.example">
    <Tree
      aria-label="Mailboxes"
      :default-expanded-value="['inbox']"
      :default-selected-value="['inbox']"
      :sx="styles.tree"
    >
      <TreeItem value="inbox" branch>
        <TreeItemContent>
          <IconPlaceholder
            lucide="FolderIcon"
            tabler="IconFolder"
            hugeicons="FolderIcon"
            phosphor="FolderIcon"
            remixicon="RiFolderLine"
          />
          <TreeItemText>Inbox</TreeItemText>
        </TreeItemContent>
        <TreeGroup>
          <TreeItem value="inbox/receipts">
            <TreeItemContent>
              <IconPlaceholder
                lucide="FolderIcon"
                tabler="IconFolder"
                hugeicons="FolderIcon"
                phosphor="FolderIcon"
                remixicon="RiFolderLine"
              />
              <TreeItemText>Receipts</TreeItemText>
            </TreeItemContent>
          </TreeItem>
          <TreeItem value="inbox/travel">
            <TreeItemContent>
              <IconPlaceholder
                lucide="FolderIcon"
                tabler="IconFolder"
                hugeicons="FolderIcon"
                phosphor="FolderIcon"
                remixicon="RiFolderLine"
              />
              <TreeItemText>Travel</TreeItemText>
            </TreeItemContent>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="archive" branch disabled>
        <TreeItemContent>
          <IconPlaceholder
            lucide="FolderIcon"
            tabler="IconFolder"
            hugeicons="FolderIcon"
            phosphor="FolderIcon"
            remixicon="RiFolderLine"
          />
          <TreeItemText>Archive (syncing)</TreeItemText>
        </TreeItemContent>
        <TreeGroup>
          <TreeItem value="archive/2025">
            <TreeItemContent>
              <IconPlaceholder
                lucide="FolderIcon"
                tabler="IconFolder"
                hugeicons="FolderIcon"
                phosphor="FolderIcon"
                remixicon="RiFolderLine"
              />
              <TreeItemText>2025</TreeItemText>
            </TreeItemContent>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="sent">
        <TreeItemContent>
          <IconPlaceholder
            lucide="FolderIcon"
            tabler="IconFolder"
            hugeicons="FolderIcon"
            phosphor="FolderIcon"
            remixicon="RiFolderLine"
          />
          <TreeItemText>Sent</TreeItemText>
        </TreeItemContent>
      </TreeItem>
    </Tree>
  </div>
</template>
