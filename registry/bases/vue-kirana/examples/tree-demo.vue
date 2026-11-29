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
      aria-label="Project files"
      :default-expanded-value="['src']"
      :default-selected-value="['src/app.tsx']"
      :sx="styles.tree"
    >
      <TreeItem value="src" branch>
        <TreeItemContent>
          <IconPlaceholder
            lucide="FolderIcon"
            tabler="IconFolder"
            hugeicons="FolderIcon"
            phosphor="FolderIcon"
            remixicon="RiFolderLine"
          />
          <TreeItemText>src</TreeItemText>
        </TreeItemContent>
        <TreeGroup>
          <TreeItem value="src/components" branch>
            <TreeItemContent>
              <IconPlaceholder
                lucide="FolderIcon"
                tabler="IconFolder"
                hugeicons="FolderIcon"
                phosphor="FolderIcon"
                remixicon="RiFolderLine"
              />
              <TreeItemText>components</TreeItemText>
            </TreeItemContent>
            <TreeGroup>
              <TreeItem value="src/components/button.tsx">
                <TreeItemContent>
                  <IconPlaceholder
                    lucide="FileCodeIcon"
                    tabler="IconFileCode"
                    hugeicons="File01Icon"
                    phosphor="FileCodeIcon"
                    remixicon="RiFileCodeLine"
                  />
                  <TreeItemText>button.tsx</TreeItemText>
                </TreeItemContent>
              </TreeItem>
              <TreeItem value="src/components/card.tsx">
                <TreeItemContent>
                  <IconPlaceholder
                    lucide="FileCodeIcon"
                    tabler="IconFileCode"
                    hugeicons="File01Icon"
                    phosphor="FileCodeIcon"
                    remixicon="RiFileCodeLine"
                  />
                  <TreeItemText>card.tsx</TreeItemText>
                </TreeItemContent>
              </TreeItem>
            </TreeGroup>
          </TreeItem>
          <TreeItem value="src/app.tsx">
            <TreeItemContent>
              <IconPlaceholder
                lucide="FileCodeIcon"
                tabler="IconFileCode"
                hugeicons="File01Icon"
                phosphor="FileCodeIcon"
                remixicon="RiFileCodeLine"
              />
              <TreeItemText>app.tsx</TreeItemText>
            </TreeItemContent>
          </TreeItem>
          <TreeItem value="src/main.tsx">
            <TreeItemContent>
              <IconPlaceholder
                lucide="FileCodeIcon"
                tabler="IconFileCode"
                hugeicons="File01Icon"
                phosphor="FileCodeIcon"
                remixicon="RiFileCodeLine"
              />
              <TreeItemText>main.tsx</TreeItemText>
            </TreeItemContent>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="public" branch>
        <TreeItemContent>
          <IconPlaceholder
            lucide="FolderIcon"
            tabler="IconFolder"
            hugeicons="FolderIcon"
            phosphor="FolderIcon"
            remixicon="RiFolderLine"
          />
          <TreeItemText>public</TreeItemText>
        </TreeItemContent>
        <TreeGroup>
          <TreeItem value="public/favicon.svg">
            <TreeItemContent>
              <IconPlaceholder
                lucide="FileTextIcon"
                tabler="IconFileText"
                hugeicons="FileIcon"
                phosphor="FileTextIcon"
                remixicon="RiFileTextLine"
              />
              <TreeItemText>favicon.svg</TreeItemText>
            </TreeItemContent>
          </TreeItem>
        </TreeGroup>
      </TreeItem>
      <TreeItem value="package.json">
        <TreeItemContent>
          <IconPlaceholder
            lucide="FileCodeIcon"
            tabler="IconFileCode"
            hugeicons="File01Icon"
            phosphor="FileCodeIcon"
            remixicon="RiFileCodeLine"
          />
          <TreeItemText>package.json</TreeItemText>
        </TreeItemContent>
      </TreeItem>
      <TreeItem value="README.md">
        <TreeItemContent>
          <IconPlaceholder
            lucide="FileTextIcon"
            tabler="IconFileText"
            hugeicons="FileIcon"
            phosphor="FileTextIcon"
            remixicon="RiFileTextLine"
          />
          <TreeItemText>README.md</TreeItemText>
        </TreeItemContent>
      </TreeItem>
    </Tree>
  </div>
</template>
