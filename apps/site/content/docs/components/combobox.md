---
title: Combobox
description: Autocomplete input with a list of suggestions.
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
keywords:
  [
    combobox,
    autocomplete,
    select,
    search,
    component,
    base,
    aria,
    ark,
    vue,
    svelte,
    solid,
  ]
---

# Combobox

<!-- ::preview item="combobox-demo" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="combobox" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
```

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]

export function ExampleCombobox() {
  return (
    <Combobox items={frameworks}>
      <ComboboxInput placeholder="Select a framework" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]

export function ExampleCombobox() {
  return (
    <Combobox allowsEmptyCollection>
      <ComboboxInput placeholder="Select a framework" />
      <ComboboxContent>
        <ComboboxList
          renderEmptyState={() => (
            <ComboboxEmpty>No items found.</ComboboxEmpty>
          )}
        >
          {frameworks.map((item) => (
            <ComboboxItem key={item} id={item}>
              {item}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]
</script>

<template>
  <Combobox :items="frameworks">
    <ComboboxInput placeholder="Select a framework" />
    <ComboboxContent>
      <ComboboxEmpty>No items found.</ComboboxEmpty>
      <ComboboxList v-slot="{ item }">
        <ComboboxItem :key="item" :value="item">{{ item }}</ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  } from "@/components/ui/combobox"

  const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]
</script>

<Combobox items={frameworks}>
  <ComboboxInput placeholder="Select a framework" />
  <ComboboxContent>
    <ComboboxEmpty>No items found.</ComboboxEmpty>
    <ComboboxList>
      {#snippet children({ item })}
        <ComboboxItem value={item}>
          {item}
        </ComboboxItem>
      {/snippet}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

export function Example() {
  const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]

  return (
    <Combobox items={frameworks}>
      <ComboboxInput placeholder="Select a framework" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {({ item }) => <ComboboxItem value={item}>{item}</ComboboxItem>}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]

@Component({
  selector: "app-example",
  imports: [
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  ],
  template: `
    <ng-container kuiCombobox [items]="frameworks">
      <div kuiComboboxInput placeholder="Select a framework"></div>
      <div kuiComboboxContent>
        <div kuiComboboxEmpty>No items found.</div>
        <div kuiComboboxList>
          <ng-template let-item>
            <div kuiComboboxItem [value]="item">{{ item }}</div>
          </ng-template>
        </div>
      </div>
    </ng-container>
  `,
})
export class Example {
  protected readonly frameworks = frameworks
}
```

<!-- ::end:only -->

## Composition

### Simple

A single-line input and a flat list (see [Basic](#basic)).

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```text
Combobox
├── ComboboxInput
└── ComboboxContent
    ├── ComboboxEmpty
    └── ComboboxList
        ├── ComboboxItem
        └── ComboboxItem
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```text
Combobox
├── ComboboxInput
└── ComboboxContent
    └── ComboboxList
        ├── ComboboxItem
        └── ComboboxItem
```

<!-- ::end:only -->

### With chips

Multi-select with `multiple`, chips, and a chips input (see [Multiple](#multiple)).

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```text
Combobox
├── ComboboxChips
│   ├── ComboboxValue
│   │   └── ComboboxChip
│   └── ComboboxChipsInput
└── ComboboxContent
    ├── ComboboxEmpty
    └── ComboboxList
        ├── ComboboxItem
        └── ComboboxItem
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```text
Combobox
├── ComboboxChips
│   ├── ComboboxChipList
│   │   └── ComboboxChip
│   └── ComboboxChipsInput
└── ComboboxContent
    └── ComboboxList
        ├── ComboboxItem
        └── ComboboxItem
```

<!-- ::end:only -->

### With groups and collection

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

Nested items per group using `ComboboxCollection` inside each `ComboboxGroup`, with a separator between groups (see [Groups](#groups)).

```text
Combobox
├── ComboboxInput
└── ComboboxContent
    ├── ComboboxEmpty
    └── ComboboxList
        ├── ComboboxGroup
        │   ├── ComboboxLabel
        │   └── ComboboxCollection
        │       ├── ComboboxItem
        │       └── ComboboxItem
        ├── ComboboxSeparator
        └── ComboboxGroup
            ├── ComboboxLabel
            └── ComboboxCollection
                ├── ComboboxItem
                └── ComboboxItem
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Nested items per group using `ComboboxGroup`, with a separator between groups (see [Groups](#groups)).

```text
Combobox
├── ComboboxInput
└── ComboboxContent
    └── ComboboxList
        ├── ComboboxGroup
        │   ├── ComboboxLabel
        │   ├── ComboboxItem
        │   └── ComboboxItem
        ├── ComboboxSeparator
        └── ComboboxGroup
            ├── ComboboxLabel
            ├── ComboboxItem
            └── ComboboxItem
```

<!-- ::end:only -->

## Custom Items

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use `itemToStringValue` when your items are objects.

```tsx
import * as React from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

type Framework = {
  label: string
  value: string
}

const frameworks: Framework[] = [
  { label: "Next.js", value: "next" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
]

export function ExampleComboboxCustomItems() {
  return (
    <Combobox
      items={frameworks}
      itemToStringValue={(framework) => framework.label}
    >
      <ComboboxInput placeholder="Select a framework" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(framework) => (
            <ComboboxItem key={framework.value} value={framework}>
              {framework.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use `textValue` when your items render JSX children.

```tsx
import * as React from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

type Framework = {
  label: string
  value: string
}

const frameworks: Framework[] = [
  { label: "Next.js", value: "next" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
]

export function ExampleComboboxCustomItems() {
  return (
    <Combobox allowsEmptyCollection>
      <ComboboxInput placeholder="Select a framework" />
      <ComboboxContent>
        <ComboboxList
          renderEmptyState={() => (
            <ComboboxEmpty>No items found.</ComboboxEmpty>
          )}
          items={frameworks}
        >
          {(framework) => (
            <ComboboxItem id={framework.value} textValue={framework.label}>
              <span>{framework.label}</span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Use `item-to-string-value` when your items are objects.

```vue
<script setup lang="ts">
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

type Framework = { label: string; value: string }

const frameworks: Framework[] = [
  { label: "Next.js", value: "next" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
]
</script>

<template>
  <Combobox
    :items="frameworks"
    :item-to-string-value="(framework: Framework) => framework.label"
  >
    <ComboboxInput placeholder="Select a framework" />
    <ComboboxContent>
      <ComboboxEmpty>No items found.</ComboboxEmpty>
      <ComboboxList v-slot="{ item: framework }">
        <ComboboxItem :key="framework.value" :value="framework">
          {{ framework.label }}
        </ComboboxItem>
      </ComboboxList>
    </ComboboxContent>
  </Combobox>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

Use `itemToStringValue` when your items are objects.

```svelte
<script lang="ts">
  import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  } from "@/components/ui/combobox"

  type Framework = { label: string; value: string }

  const frameworks: Framework[] = [
    { label: "Next.js", value: "next" },
    { label: "SvelteKit", value: "sveltekit" },
    { label: "Nuxt", value: "nuxt" },
  ]
</script>

<Combobox
  items={frameworks}
  itemToStringValue={(framework: Framework) => framework.label}
>
  <ComboboxInput placeholder="Select a framework" />
  <ComboboxContent>
    <ComboboxEmpty>No items found.</ComboboxEmpty>
    <ComboboxList>
      {#snippet children({ item: framework })}
        <ComboboxItem value={framework}>
          {framework.label}
        </ComboboxItem>
      {/snippet}
    </ComboboxList>
  </ComboboxContent>
</Combobox>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

Use `itemToStringValue` when your items are objects.

```tsx
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

type Framework = { label: string; value: string }

const frameworks: Framework[] = [
  { label: "Next.js", value: "next" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
]

export function Example() {
  return (
    <Combobox
      items={frameworks}
      itemToStringValue={(framework: Framework) => framework.label}
    >
      <ComboboxInput placeholder="Select a framework" />
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {({ item: framework }) => (
            <ComboboxItem value={framework}>{framework.label}</ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Use `itemToStringValue` when your items are objects.

```ts
import { Component } from "@angular/core"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "SvelteKit", value: "sveltekit" },
  { label: "Nuxt", value: "nuxt" },
]

@Component({
  selector: "app-example",
  imports: [
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
  ],
  template: `
    <ng-container
      kuiCombobox
      [items]="frameworks"
      [itemToStringValue]="(framework) => framework.label"
    >
      <div kuiComboboxInput placeholder="Select a framework"></div>
      <div kuiComboboxContent>
        <div kuiComboboxEmpty>No items found.</div>
        <div kuiComboboxList>
          <ng-template let-framework>
            <div kuiComboboxItem [value]="framework">{{ framework.label }}</div>
          </ng-template>
        </div>
      </div>
    </ng-container>
  `,
})
export class Example {
  protected readonly frameworks = frameworks
}
```

<!-- ::end:only -->

## Multiple Selection

Use `multiple` with chips for multi-select behavior.

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
import * as React from "react"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/components/ui/combobox"

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]

export function ExampleComboboxMultiple() {
  const [value, setValue] = React.useState<string[]>([])

  return (
    <Combobox
      items={frameworks}
      multiple
      value={value}
      onValueChange={setValue}
    >
      <ComboboxChips>
        <ComboboxValue>
          {value.map((item) => (
            <ComboboxChip key={item}>{item}</ComboboxChip>
          ))}
        </ComboboxValue>
        <ComboboxChipsInput placeholder="Add framework" />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxEmpty>No items found.</ComboboxEmpty>
        <ComboboxList>
          {(item) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
import * as React from "react"

import {
  Combobox,
  ComboboxChip,
  ComboboxChipList,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

const frameworks = ["Next.js", "SvelteKit", "Nuxt.js", "Remix", "Astro"]

export function ExampleComboboxMultiple() {
  const [value, setValue] = React.useState<string[]>([])

  return (
    <Combobox
      selectionMode="multiple"
      value={value}
      onChange={setValue}
      allowsEmptyCollection
    >
      <ComboboxChips>
        <ComboboxChipList<{ name: string }>>
          {(value) => <ComboboxChip id={value.name}>{value.name}</ComboboxChip>}
        </ComboboxChipList>
        <ComboboxChipsInput placeholder="Add framework" />
      </ComboboxChips>
      <ComboboxContent>
        <ComboboxList
          renderEmptyState={() => (
            <ComboboxEmpty>No items found.</ComboboxEmpty>
          )}
        >
          {frameworks.map((item) => (
            <ComboboxItem key={item} id={item}>
              {item}
            </ComboboxItem>
          ))}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
```

<!-- ::end:only -->

## Basic

A simple combobox with a list of frameworks.

<!-- ::preview item="combobox-basic" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Multiple

A combobox with multiple selection using `multiple` and `ComboboxChips`.

<!-- ::preview item="combobox-multiple" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Clear Button

Use the `showClear` prop to show a clear button.

<!-- ::preview item="combobox-clear" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Groups

Use `ComboboxGroup` and `ComboboxSeparator` to group items.

<!-- ::preview item="combobox-groups" height="760" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Custom Items

<!-- ::start:only react/kirana,react/base,react/uisdk -->

You can render a custom component inside `ComboboxItem`.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

You can render custom component inside `ComboboxItem`.

<!-- ::end:only -->

<!-- ::preview item="combobox-custom" height="760" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Invalid

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `aria-invalid` prop to make the combobox invalid.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use the `isInvalid` prop to make the combobox invalid.

<!-- ::end:only -->

<!-- ::preview item="combobox-invalid" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Disabled

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `disabled` prop to disable the combobox.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use the `isDisabled` prop to disable the combobox.

<!-- ::end:only -->

<!-- ::preview item="combobox-disabled" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

## Auto Highlight

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `autoHighlight` prop to automatically highlight the first item on filter.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Use the `auto-highlight` prop to automatically highlight the first item on filter.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

Use the `autoHighlight` prop to automatically highlight the first item on filter.

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

Use the `autoHighlight` prop to automatically highlight the first item on filter.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Add `autoHighlight` to the combobox (`<ng-container kuiCombobox autoHighlight>`) to highlight the first item on filter.

<!-- ::end:only -->

<!-- ::preview item="combobox-auto-highlight" height="420" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

## Popup

<!-- ::start:only react/kirana,react/base,react/uisdk -->

You can trigger the combobox from a button or any other component by using the `render` prop. Move the `ComboboxInput` inside the `ComboboxContent`.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

You can trigger the combobox from a button or any other component by giving `ComboboxTrigger` the element (`as-child`). Move the `ComboboxInput` inside the `ComboboxContent`.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

You can trigger the combobox from a button or any other component by giving `ComboboxTrigger` the element (its `asChild` snippet, whose second argument is the chevron to render inside it). Move the `ComboboxInput` inside the `ComboboxContent`.

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

You can trigger the combobox from a button or any other component by giving `ComboboxTrigger` the element (its `asChild` function, whose second argument draws the chevron inside it). Move the `ComboboxInput` inside the `ComboboxContent`.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

You can trigger the combobox from a button or any other component by putting `kuiComboboxTrigger` on it (`<button kuiButton kuiComboboxTrigger>`), which draws the chevron inside it. Move the `kuiComboboxInput` inside the `kuiComboboxContent`.

<!-- ::end:only -->

<!-- ::preview item="combobox-popup" height="700" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::end:only -->

## Input Group

You can add an addon to the combobox by using the `InputGroupAddon` component inside the `ComboboxInput`.

<!-- ::preview item="combobox-input-group" height="760" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

## Virtualized

For thousands of items, draw only the rows in view with a virtualizer such as
[TanStack Virtual](https://tanstack.com/virtual). Give the root `virtualized`: how many rows there
are, each row's label, the place of a value, and how to bring a row into view. Each
`ComboboxItem` takes its `index` among them all, so the arrows move through every row and ask for
the next one to be drawn, and a reopened list goes to the chosen row. You filter the rows yourself
from `onInputValueChange` and draw only the rows in view inside `ComboboxList`, as the demo does:
a root given no `items` leaves the list's rows to you.

<!-- ::preview item="combobox-virtualized" height="420" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

<!-- ::end:only -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="combobox-rtl" height="504" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See Kirana Primitives' [Combobox](/docs/primitives/components/combobox) for the parts it is built on. The combobox takes the type of its `items` (`Value`): its value is an item, or with `multiple` a list of them, and its highlighted item an item, with no cast.

<!-- ::end:only -->

<!-- ::start:only react/kirana -->

| Prop                                          | Type                                                                  |
| --------------------------------------------- | --------------------------------------------------------------------- |
| `items`                                       | `Value[]`, or groups of them: `{ value, items: Value[] }[]`           |
| `value`, `defaultValue`                       | `Value \| null`; with `multiple`, `Value[]`                           |
| `onValueChange`                               | `(value: Value \| null, details) => void`; with `multiple`, `Value[]` |
| `highlightedValue`, `defaultHighlightedValue` | `Value \| null`                                                       |
| `onHighlightedValueChange`                    | `(value: Value \| null, details) => void`                             |
| `itemToStringLabel`, `itemToStringValue`      | `(item: Value) => string`                                             |

<!-- ::end:only -->

<!-- ::start:only vue/kirana -->

| Prop or event                                            | Type                                                        |
| -------------------------------------------------------- | ----------------------------------------------------------- |
| `items`                                                  | `Value[]`, or groups of them: `{ value, items: Value[] }[]` |
| `v-model`, `default-value`                               | `Value \| null`; with `multiple`, `Value[]`                 |
| `v-model:highlighted-value`, `default-highlighted-value` | `Value \| null`                                             |
| `@highlighted-value-change`                              | `(value: Value \| null, details) => void`                   |
| `item-to-string-label`, `item-to-string-value`           | `(item: Value) => string`                                   |

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,solid/kirana -->

| Prop                                          | Type                                                                      |
| --------------------------------------------- | ------------------------------------------------------------------------- |
| `items`                                       | `Value[]`, or groups of them: `{ value, items: Value[] }[]`               |
| `value`, `defaultValue`                       | `Value \| null`; with `multiple`, `Value[]`                               |
| `onValueChange`                               | `(details: { value: Value \| null }) => void`; with `multiple`, `Value[]` |
| `highlightedValue`, `defaultHighlightedValue` | `Value \| null`                                                           |
| `onHighlightedValueChange`                    | `(value: Value \| null, details) => void`                                 |
| `itemToStringLabel`, `itemToStringValue`      | `(item: Value) => string`                                                 |

<!-- ::end:only -->

<!-- ::start:only angular/kirana -->

| Input or output                                     | Type                                                        |
| --------------------------------------------------- | ----------------------------------------------------------- |
| `[items]`                                           | `Value[]`, or groups of them: `{ value, items: Value[] }[]` |
| `[(value)]`, `[defaultValue]`                       | `Value \| null`; with `[multiple]="true"`, `Value[]`        |
| `[(highlightedValue)]`, `[defaultHighlightedValue]` | `Value \| null`                                             |
| `[itemToStringLabel]`, `[itemToStringValue]`        | `(item: Value) => string`                                   |

Angular's compiler reads `Value` from `[items]` alone, so items written `as const` make the value one of those literals. It reads a list only from a literal `[multiple]="true"`: with the bare `multiple` attribute, or a bound boolean, `(valueChange)` is typed as either an item or a list.

<!-- ::end:only -->

<!-- ::start:only react/base -->

See the [Base UI](https://base-ui.com/react/components/combobox#api-reference) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria](https://react-aria.adobe.com/ComboBox#api) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Combobox](https://ark-ui.com/vue/docs/components/combobox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Combobox](https://reka-ui.com/docs/components/combobox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Combobox](https://ark-ui.com/svelte/docs/components/combobox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Combobox](https://bits-ui.com/docs/components/combobox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Combobox](https://ark-ui.com/solid/docs/components/combobox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

Angular's is the registry's own, with Base UI's API: `<ng-container kuiCombobox [items]="…">` takes `defaultValue` or `[(value)]`, `multiple`, `autoHighlight`, `disabled`, `itemToStringLabel` and `itemToStringValue`. `kuiComboboxList` and `kuiComboboxCollection` draw each match through your `<ng-template let-item>`, as React's take a function; `#combo="kuiCombobox"` reads the chosen items (`combo.selected()`) for chips.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words Combobox writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part            | Prop    | Default   | Labels key       |
| --------------- | ------- | --------- | ---------------- |
| `ComboboxClear` | `label` | `"Clear"` | `combobox.clear` |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words Combobox writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part               | Input        | Default   | Labels key       |
| ------------------ | ------------ | --------- | ---------------- |
| `kuiComboboxInput` | `clearLabel` | `"Clear"` | `combobox.clear` |

`clearLabel` names the clear button the input draws with `showClear`.

<!-- ::end:only -->
