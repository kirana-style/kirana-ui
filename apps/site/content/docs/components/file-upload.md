---
title: File Upload
description: Files chosen with a button or dropped on an area, then listed. Built on Kirana Primitives.
section: components
variants:
  [react/kirana, vue/kirana, svelte/kirana, solid/kirana, angular/kirana]
keywords:
  [file upload, upload, dropzone, drag and drop, files, form, component, kirana]
---

# File Upload

<!-- ::preview item="file-upload-demo" height="420" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

File Upload is the registry's own component, built on the [File Upload](/docs/primitives/components/file-upload) of Kirana Primitives. Its dropzone is drawn as an [Empty](/docs/components/empty) area with a dashed border, its trigger is an outline [Button](/docs/components/button), and each file is a row in the outline [Item](/docs/components/item)'s look, with its name, its size and a button that removes it.

## Installation

<!-- ::installation name="file-upload" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

## Usage

<!-- ::start:tabs -->

### Kirana Primitives, Solid · Kirana Primitives

```tsx
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadList,
  FileUploadTrigger,
} from "@/components/ui/file-upload"
```

```tsx
<FileUpload multiple>
  <FileUploadDropzone aria-label="Upload files">
    <FileUploadTrigger>Browse files</FileUploadTrigger>
  </FileUploadDropzone>
  <FileUploadList />
</FileUpload>
```

### Vue · Kirana Primitives

```vue
<script setup lang="ts">
import {
  FileUpload,
  FileUploadDropzone,
  FileUploadList,
  FileUploadTrigger,
} from "@/components/ui/file-upload"
</script>

<template>
  <FileUpload multiple>
    <FileUploadDropzone aria-label="Upload files">
      <FileUploadTrigger>Browse files</FileUploadTrigger>
    </FileUploadDropzone>
    <FileUploadList />
  </FileUpload>
</template>
```

### Svelte · Kirana Primitives

```svelte
<script lang="ts">
  import {
    FileUpload,
    FileUploadDropzone,
    FileUploadList,
    FileUploadTrigger,
  } from "@/components/ui/file-upload"
</script>

<FileUpload multiple>
  <FileUploadDropzone aria-label="Upload files">
    <FileUploadTrigger>Browse files</FileUploadTrigger>
  </FileUploadDropzone>
  <FileUploadList />
</FileUpload>
```

### Angular · Kirana Primitives

```ts
import { Component } from "@angular/core"

import {
  FileUpload,
  FileUploadDropzone,
  FileUploadList,
  FileUploadTrigger,
} from "@/components/ui/file-upload"

@Component({
  selector: "app-example",
  imports: [FileUpload, FileUploadDropzone, FileUploadList, FileUploadTrigger],
  template: `
    <div kuiFileUpload [multiple]="true">
      <div kuiFileUploadDropzone aria-label="Upload files">
        <button kuiFileUploadTrigger>Browse files</button>
      </div>
      <ul kuiFileUploadList></ul>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:tabs -->

`FileUploadList` draws a row for each file when it is given no children, and each row draws its icon, name, size and remove button when it is given none. Write the parts yourself to change what a row shows:

<!-- ::start:tabs -->

### Kirana Primitives, Solid · Kirana Primitives

```tsx
<FileUploadList>
  <FileUploadItems>
    {(entry) => (
      <FileUploadItem entry={entry}>
        <FileUploadItemName />
        <FileUploadItemSize />
        <FileUploadItemRemove />
      </FileUploadItem>
    )}
  </FileUploadItems>
</FileUploadList>
```

### Vue · Kirana Primitives

```vue
<script setup lang="ts">
import {
  FileUpload,
  FileUploadItem,
  FileUploadItemName,
  FileUploadItemRemove,
  FileUploadItemSize,
  FileUploadItems,
  FileUploadList,
} from "@/components/ui/file-upload"
</script>

<template>
  <FileUpload>
    <FileUploadList>
      <FileUploadItems v-slot="{ entry }">
        <FileUploadItem :key="entry.key" :entry="entry">
          <FileUploadItemName />
          <FileUploadItemSize />
          <FileUploadItemRemove />
        </FileUploadItem>
      </FileUploadItems>
    </FileUploadList>
  </FileUpload>
</template>
```

### Svelte · Kirana Primitives

```svelte
<script lang="ts">
  import {
    FileUpload,
    FileUploadItem,
    FileUploadItemName,
    FileUploadItemRemove,
    FileUploadItemSize,
    FileUploadItems,
    FileUploadList,
  } from "@/components/ui/file-upload"
</script>

<FileUpload>
  <FileUploadList>
    <FileUploadItems>
      {#snippet children(entry)}
        <FileUploadItem {entry}>
          <FileUploadItemName />
          <FileUploadItemSize />
          <FileUploadItemRemove />
        </FileUploadItem>
      {/snippet}
    </FileUploadItems>
  </FileUploadList>
</FileUpload>
```

### Angular · Kirana Primitives

```ts
import { Component } from "@angular/core"

import {
  FileUpload,
  FileUploadItem,
  FileUploadItemName,
  FileUploadItemRemove,
  FileUploadItemSize,
  FileUploadItems,
  FileUploadList,
} from "@/components/ui/file-upload"

@Component({
  selector: "app-example",
  imports: [
    FileUpload,
    FileUploadItem,
    FileUploadItemName,
    FileUploadItemRemove,
    FileUploadItemSize,
    FileUploadItems,
    FileUploadList,
  ],
  template: `
    <div kuiFileUpload>
      <ul kuiFileUploadList>
        <li *kuiFileUploadItems="let entry" kuiFileUploadItem [entry]="entry">
          <span kuiFileUploadItemName></span>
          <span kuiFileUploadItemSize></span>
          <button kuiFileUploadItemRemove></button>
        </li>
      </ul>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:tabs -->

## Examples

### Button

A trigger and a list, with no area to drop on. The root holds the hidden file input, so the trigger alone opens the file picker.

<!-- ::preview item="file-upload-button" height="300" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

### Multiple

`multiple` holds several files and `maxFiles` caps them. `onFilesReject` tells the page which files were left out and why, and `FileUploadClear` removes every file.

<!-- ::preview item="file-upload-multiple" height="520" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

### Accept

`accept` takes what a file input's `accept` takes. A file of another type, or one larger than `maxSize`, reaches `onFilesReject` with its reasons, which the example shows in a [Field](/docs/components/field)'s error.

<!-- ::preview item="file-upload-accept" height="420" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

### Disabled

`disabled` on the root: no file can be added or removed.

<!-- ::preview item="file-upload-disabled" height="420" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

## API Reference

Every part takes the props of its primitive's part, listed on the [File Upload primitive](/docs/primitives/components/file-upload)'s page, and Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

### FileUpload

The root: its parts in a column. It holds the hidden file input that the form submits and the file picker fills.

| Prop            | Type                                              | Default | Description                                                     |
| --------------- | ------------------------------------------------- | ------- | --------------------------------------------------------------- |
| `files`         | `readonly File[]`                                 | -       | The files it holds, when the caller holds them.                 |
| `defaultFiles`  | `readonly File[]`                                 | -       | The files it starts with. Read once.                            |
| `onFilesChange` | `(files: File[], details: ChangeDetails) => void` | -       | Heard as the files are about to change.                         |
| `onFilesReject` | `(rejections: FileRejection[]) => void`           | -       | Told the files that were not taken, each with its reasons.      |
| `accept`        | `string \| readonly string[]`                     | -       | What may be taken: extensions, types and kinds (`"image/*"`).   |
| `multiple`      | `boolean`                                         | `false` | Whether several files are held.                                 |
| `maxFiles`      | `number`                                          | -       | With `multiple`, how many files it holds at most.               |
| `maxSize`       | `number`                                          | -       | The largest a file may be, in bytes.                            |
| `minSize`       | `number`                                          | -       | The smallest a file may be, in bytes.                           |
| `validate`      | `(file: File) => boolean`                         | -       | Whether a file may be taken, asked after the checks above.      |
| `disabled`      | `boolean`                                         | `false` | No file can be taken or removed.                                |
| `required`      | `boolean`                                         | `false` | In a `Field`, holding none is invalid.                          |
| `name`          | `string`                                          | -       | With a name, the files are submitted with the form around them. |
| `labels`        | `{ remove?: (file: string) => string }`           | -       | Each file's remove button's name, over the labels provider's.   |
| `sx`            | `Sx`                                              | -       | Styles merged with the root's own.                              |

### FileUploadDropzone

The dashed area files are dropped on. A pointer's press on it opens the file picker, and its border and surface change while files are dragged over it. It is a group, not a control: it takes no Tab stop and no keys, and the trigger inside it is the keyboard's way in, with the Button's focus ring. Name it with `aria-label`. Leave it out for an upload with a trigger alone.

| Prop | Type | Default | Description                            |
| ---- | ---- | ------- | -------------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the dropzone's own. |

### FileUploadTrigger

A [Button](/docs/components/button) that opens the file picker.

| Prop      | Type                   | Default     | Description                    |
| --------- | ---------------------- | ----------- | ------------------------------ |
| `variant` | The Button's `variant` | `"outline"` | The Button's look.             |
| `size`    | The Button's `size`    | `"default"` | The Button's size.             |
| `sx`      | `Sx`                   | -           | Styles merged with the Button. |

### FileUploadList

The list of files, hidden while it holds none. Without children it draws a `FileUploadItem` for each file.

| Prop       | Type        | Default | Description                        |
| ---------- | ----------- | ------- | ---------------------------------- |
| `children` | `ReactNode` | -       | The list's own `FileUploadItems`.  |
| `sx`       | `Sx`        | -       | Styles merged with the list's own. |

### FileUploadItems

Draws its child once for each file. It draws no element.

| Prop       | Type                                    | Default | Description               |
| ---------- | --------------------------------------- | ------- | ------------------------- |
| `children` | `(entry: FileUploadEntry) => ReactNode` | -       | Required. Draws one file. |

### FileUploadItem

One file. Without children it draws a file icon, `FileUploadItemName`, `FileUploadItemSize` and `FileUploadItemRemove`.

| Prop    | Type              | Default | Description                                       |
| ------- | ----------------- | ------- | ------------------------------------------------- |
| `entry` | `FileUploadEntry` | -       | Required. The file, as `FileUploadItems` gave it. |
| `sx`    | `Sx`              | -       | Styles merged with the row's own.                 |

### FileUploadItemName

The file's name, cut short with an ellipsis, unless it is given children.

| Prop | Type | Default | Description                        |
| ---- | ---- | ------- | ---------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the name's own. |

### FileUploadItemSize

The file's size as people read one, in muted text, unless it is given children: "1.5 KB" in
English, "1,5 ko" in French.

| Prop     | Type     | Default      | Description                                        |
| -------- | -------- | ------------ | -------------------------------------------------- |
| `locale` | `string` | The reader's | The language the size is written in, its unit too. |
| `sx`     | `Sx`     | -            | Styles merged with the size's own.                 |

### FileUploadItemRemove

A ghost icon [Button](/docs/components/button) that removes its file. Without children it draws a cross. It is named "Remove" and the file's name, the root's `labels.remove`, whatever it shows: one with words of its own, such as "Delete", takes an `aria-label` that holds them, since a person who speaks to the page asks for what they read.

| Prop      | Type                   | Default     | Description                         |
| --------- | ---------------------- | ----------- | ----------------------------------- |
| `label`   | `string`               | -           | Its name, while it draws its cross. |
| `variant` | The Button's `variant` | `"ghost"`   | The Button's look.                  |
| `size`    | The Button's `size`    | `"icon-xs"` | The Button's size.                  |
| `sx`      | `Sx`                   | -           | Styles merged with the Button.      |

### FileUploadClear

A [Button](/docs/components/button) that removes every file, hidden while there is none.

| Prop      | Type                   | Default   | Description                    |
| --------- | ---------------------- | --------- | ------------------------------ |
| `variant` | The Button's `variant` | `"ghost"` | The Button's look.             |
| `size`    | The Button's `size`    | `"sm"`    | The Button's size.             |
| `sx`      | `Sx`                   | -         | Styles merged with the Button. |

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana -->

The words File Upload writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part              | Prop            | Default                | Labels key          |
| ----------------- | --------------- | ---------------------- | ------------------- |
| `FileUpload`      | `labels.remove` | `` `Remove ${file}` `` | `fileUpload.remove` |
| `FileUploadClear` | `label`         | `"Remove all"`         | `fileUpload.clear`  |

`fileUpload.remove` is a function, given the file's name: `` (file) => `Remove ${file}` ``. The primitive names every file's remove button with it; `FileUploadItemRemove`'s `label` names one over it.

<!-- ::end:only -->

<!-- ::start:only angular/kirana -->

The words File Upload writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                 | Input           | Default                | Labels key          |
| -------------------- | --------------- | ---------------------- | ------------------- |
| `kuiFileUpload`      | `labels.remove` | `` `Remove ${file}` `` | `fileUpload.remove` |
| `kuiFileUploadClear` | `label`         | `"Remove all"`         | `fileUpload.clear`  |

`fileUpload.remove` is a function, given the file's name: `` (file) => `Remove ${file}` ``. The primitive names every file's remove button with it; `kuiFileUploadItemRemove`'s `label` names one over it.

<!-- ::end:only -->
