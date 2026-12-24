---
title: Checkbox
description: A control that allows the user to toggle between checked and not checked.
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
  [checkbox, form, field, component, base, aria, ark, vue, svelte, solid]
---

# Checkbox

<!-- ::preview item="checkbox-demo" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="checkbox" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import { Checkbox } from "@/components/ui/checkbox"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Checkbox />
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Checkbox />
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Checkbox />
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Checkbox />
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import { Checkbox } from "@/components/ui/checkbox"

@Component({
  selector: "app-example",
  imports: [Checkbox],
  template: ` <span kuiCheckbox></span> `,
})
export class Example {}
```

<!-- ::end:only -->

## Checked State

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use `defaultChecked` for uncontrolled checkboxes, or `checked` and
`onCheckedChange` to control the state.

```tsx
import * as React from "react"

export function Example() {
  const [checked, setChecked] = React.useState(false)

  return <Checkbox checked={checked} onCheckedChange={setChecked} />
}
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use `defaultSelected` for uncontrolled checkboxes, or `isSelected` and
`onChange` to control the state.

```tsx
import * as React from "react"

export function Example() {
  const [checked, setChecked] = React.useState(false)

  return <Checkbox isSelected={checked} onChange={setChecked} />
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Use `default-checked` for uncontrolled checkboxes, or `v-model:checked` to control the state.

```vue
<script setup lang="ts">
import { ref } from "vue"

import { Checkbox } from "@/components/ui/checkbox"

const checked = ref(false)
</script>

<template>
  <Checkbox v-model:checked="checked" />
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

Use `defaultChecked` for uncontrolled checkboxes, or `checked` and
`onCheckedChange` to control the state. `onCheckedChange` is given `{ checked }`.

```svelte
<script lang="ts">
  import { Checkbox } from "@/components/ui/checkbox"

  let checked = $state(false)
</script>

<Checkbox
  {checked}
  onCheckedChange={(details: { checked: boolean | "indeterminate" }) =>
    (checked = details.checked === true)
  }
/>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

Use `defaultChecked` for uncontrolled checkboxes, or `checked` and
`onCheckedChange` to control the state. `onCheckedChange` is given `{ checked }`.

```tsx
import { createSignal } from "solid-js"

import { Checkbox } from "@/components/ui/checkbox"

export function Example() {
  const [checked, setChecked] = createSignal(false)

  return (
    <Checkbox
      checked={checked()}
      onCheckedChange={(details: { checked: boolean | "indeterminate" }) =>
        setChecked(details.checked === true)
      }
    />
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Use `defaultChecked` for uncontrolled checkboxes, or `[checked]` and
`(checkedChange)` to control the state.

```ts
import { Component, signal } from "@angular/core"

import { Checkbox } from "@/components/ui/checkbox"

@Component({
  selector: "app-example",
  imports: [Checkbox],
  template: `
    <span
      kuiCheckbox
      [checked]="checked()"
      (checkedChange)="checked.set($event)"
    ></span>
  `,
})
export class Example {
  protected readonly checked = signal(false)
}
```

<!-- ::end:only -->

## Invalid State

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Set `aria-invalid` on the checkbox and `data-invalid` on the field wrapper to
show the invalid styles.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Set `isInvalid` on the checkbox and `data-invalid` on the field wrapper to
show the invalid styles.

<!-- ::end:only -->

<!-- ::preview item="checkbox-invalid" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Basic

Pair the checkbox with `Field` and `FieldLabel` for proper layout and labeling.

<!-- ::preview item="checkbox-basic" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Description

Use `FieldContent` and `FieldDescription` for helper text.

<!-- ::preview item="checkbox-description" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Disabled

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `disabled` prop to prevent interaction and add the `data-disabled` attribute to the `<Field>` component for disabled styles.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use the `isDisabled` prop to prevent interaction and add the `data-disabled` attribute to the `<Field>` component for disabled styles.

<!-- ::end:only -->

<!-- ::preview item="checkbox-disabled" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Group

Use multiple fields to create a checkbox list.

<!-- ::preview item="checkbox-group" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Table

<!-- ::preview item="checkbox-table" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="checkbox-rtl" height="320" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI](https://base-ui.com/react/components/checkbox#api-reference) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria](https://react-aria.adobe.com/Checkbox#api) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Checkbox](https://ark-ui.com/vue/docs/components/checkbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Checkbox](https://reka-ui.com/docs/components/checkbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Checkbox](https://ark-ui.com/svelte/docs/components/checkbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Checkbox](https://bits-ui.com/docs/components/checkbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Checkbox](https://ark-ui.com/solid/docs/components/checkbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

See the [ng-primitives Checkbox](https://angularprimitives.com/primitives/checkbox) documentation.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.
