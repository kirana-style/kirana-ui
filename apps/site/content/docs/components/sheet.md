---
title: Sheet
description: Extends the Dialog to display content from an edge of the screen.
section: components
variants:
  [
    react/kirana,
    react/base,
    react/aria,
    react/uisdk,
    vue/kirana,
    vue/ark,
    vue/reka,
    vue/uisdk,
    svelte/kirana,
    svelte/ark,
    svelte/bits,
    svelte/uisdk,
    solid/kirana,
    solid/ark,
    solid/uisdk,
    angular/kirana,
    angular/ng,
    angular/uisdk,
  ]
keywords: [sheet, component, base, aria, ark, vue, svelte, solid, angular]
---

# Sheet

<!-- ::preview item="sheet-demo" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

A sheet slides in from the side its `side` names: `top`, `right`, `bottom` or `left`.

## Installation

<!-- ::installation name="sheet" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

<!-- ::start:tabs -->

### Base UI, UI SDK, Kirana Primitives

```tsx
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function Example() {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="outline" />}>Open</SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here.
          </SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  )
}
```

### React Aria

```tsx
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

export function Example() {
  return (
    <SheetTrigger>
      <Button variant="outline">Open</Button>
      <Sheet side="right">
        <SheetHeader>
          <SheetTitle>Edit profile</SheetTitle>
          <SheetDescription>
            Make changes to your profile here.
          </SheetDescription>
        </SheetHeader>
      </Sheet>
    </SheetTrigger>
  )
}
```

### Vue · Ark UI, Vue · Kirana Primitives, Vue · Reka UI, Vue · UI SDK

```vue
<script setup lang="ts">
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
</script>

<template>
  <Sheet>
    <SheetTrigger as-child>
      <Button variant="outline">Open</Button>
    </SheetTrigger>
    <SheetContent side="right">
      <SheetHeader>
        <SheetTitle>Edit profile</SheetTitle>
        <SheetDescription>Make changes to your profile here.</SheetDescription>
      </SheetHeader>
    </SheetContent>
  </Sheet>
</template>
```

### Svelte · Ark UI, Svelte · Kirana Primitives, Svelte · Bits UI, Svelte · UI SDK

```svelte
<script lang="ts">
  import { Button } from "@/components/ui/button"
  import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "@/components/ui/sheet"
</script>

<Sheet>
  <SheetTrigger>
    {#snippet asChild(props)}
      <Button {...props()} variant="outline">Open</Button>
    {/snippet}
  </SheetTrigger>
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Edit profile</SheetTitle>
      <SheetDescription>Make changes to your profile here.</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>
```

### Solid · Ark UI, Solid · UI SDK, Solid · Kirana Primitives

```tsx
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

;<Sheet>
  <SheetTrigger
    asChild={(props) => (
      <Button {...props()} variant="outline">
        Open
      </Button>
    )}
  />
  <SheetContent side="right">
    <SheetHeader>
      <SheetTitle>Edit profile</SheetTitle>
      <SheetDescription>Make changes to your profile here.</SheetDescription>
    </SheetHeader>
  </SheetContent>
</Sheet>
```

### Angular · NG Primitives, Angular · Kirana Primitives, Angular · UI SDK

```ts
import { Component } from "@angular/core"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

@Component({
  selector: "app-example",
  imports: [
    Button,
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  ],
  template: `
    <ng-container kuiSheet>
      <button kuiButton kuiSheetTrigger variant="outline">Open</button>
      <div kuiSheetContent>
        <div kuiSheetHeader>
          <h2 kuiSheetTitle>Are you absolutely sure?</h2>
          <p kuiSheetDescription>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </p>
        </div>
      </div>
    </ng-container>
  `,
})
export class Example {}
```

<!-- ::end:tabs -->

## Composition

Use the following composition to build a `Sheet`:

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

```text
Sheet
├── SheetTrigger
└── SheetContent
    ├── SheetHeader
    │   ├── SheetTitle
    │   └── SheetDescription
    └── SheetFooter
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```text
SheetTrigger
├── Button
└── Sheet
    ├── SheetHeader
    │   ├── SheetTitle
    │   └── SheetDescription
    └── SheetFooter
```

<!-- ::end:only -->

## Side

Use the `side` prop on `SheetContent` to set the edge of the screen where the sheet appears. Values are `top`, `right`, `bottom`, or `left`.

<!-- ::preview item="sheet-side" height="640" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## No Close Button

Use `showCloseButton={false}` on `SheetContent` to hide the close button.

<!-- ::preview item="sheet-no-close-button" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="sheet-rtl" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI Dialog](https://base-ui.com/react/components/dialog#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria Modal](https://react-aria.adobe.com/Modal#api) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Dialog](https://ark-ui.com/vue/docs/components/dialog#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Dialog](https://reka-ui.com/docs/components/dialog#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Dialog](https://ark-ui.com/svelte/docs/components/dialog#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Dialog](https://bits-ui.com/docs/components/dialog#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Dialog](https://ark-ui.com/solid/docs/components/dialog#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

Angular's is the registry's own modal (`lib/angular/modal.ts`) in Base UI's markup: `[(open)]` or `defaultOpen`; focus moves inside and stays there, the page behind is locked, and Escape and a press on the backdrop closes it.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See the primitives' [Dialog](/docs/primitives/components/dialog) page.

<!-- ::end:only -->

<!-- ::start:only react/uisdk -->

See the [UI SDK Dialog](https://ui-sdk.dev/docs/react/components/dialog) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

See the [UI SDK Dialog](https://ui-sdk.dev/docs/vue/components/dialog) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

See the [UI SDK Dialog](https://ui-sdk.dev/docs/svelte/components/dialog) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

See the [UI SDK Dialog](https://ui-sdk.dev/docs/solid/components/dialog) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

See the [UI SDK Dialog](https://ui-sdk.dev/docs/angular/components/dialog) documentation.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words Sheet writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part           | Prop         | Default   | Labels key    |
| -------------- | ------------ | --------- | ------------- |
| `SheetContent` | `closeLabel` | `"Close"` | `sheet.close` |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words Sheet writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part              | Input        | Default   | Labels key    |
| ----------------- | ------------ | --------- | ------------- |
| `kuiSheetContent` | `closeLabel` | `"Close"` | `sheet.close` |

<!-- ::end:only -->
