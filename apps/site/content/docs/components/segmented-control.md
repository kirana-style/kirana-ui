---
title: Segmented Control
description: One value chosen from a few, always one chosen, built on Kirana Primitives.
section: components
variants:
  [react/kirana, vue/kirana, svelte/kirana, solid/kirana, angular/kirana]
keywords:
  [
    segmented control,
    segmented,
    switch,
    view,
    toggle group,
    component,
    kirana,
    primitives,
  ]
---

# Segmented Control

<!-- ::preview item="segmented-control-demo" height="360" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

Segmented Control is built on the [Segmented Control primitive](/docs/primitives/components/segmented-control) of Kirana Primitives: a radio group, one of its items always chosen, whose arrow keys choose as they move. It looks like the default list of [Tabs](/docs/components/tabs) in every style, the chosen item on an inset surface that slides to a new choice.

## Installation

<!-- ::installation name="segmented-control" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

## Usage

<!-- ::start:tabs -->

### Kirana Primitives, Solid · Kirana Primitives

```tsx
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"
```

```tsx
<SegmentedControl defaultValue="list" aria-label="View">
  <SegmentedControlItem value="list">List</SegmentedControlItem>
  <SegmentedControlItem value="board">Board</SegmentedControlItem>
  <SegmentedControlItem value="calendar">Calendar</SegmentedControlItem>
</SegmentedControl>
```

### Vue · Kirana Primitives

```vue
<script setup lang="ts">
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"
</script>

<template>
  <SegmentedControl default-value="list" aria-label="View">
    <SegmentedControlItem value="list">List</SegmentedControlItem>
    <SegmentedControlItem value="board">Board</SegmentedControlItem>
    <SegmentedControlItem value="calendar">Calendar</SegmentedControlItem>
  </SegmentedControl>
</template>
```

### Svelte · Kirana Primitives

```svelte
<script lang="ts">
  import {
    SegmentedControl,
    SegmentedControlItem,
  } from "@/components/ui/segmented-control"
</script>

<SegmentedControl defaultValue="list" aria-label="View">
  <SegmentedControlItem value="list">List</SegmentedControlItem>
  <SegmentedControlItem value="board">Board</SegmentedControlItem>
  <SegmentedControlItem value="calendar">Calendar</SegmentedControlItem>
</SegmentedControl>
```

### Angular · Kirana Primitives

```ts
import { Component } from "@angular/core"

import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control"

@Component({
  selector: "app-example",
  imports: [SegmentedControl, SegmentedControlItem],
  template: `
    <div kuiSegmentedControl defaultValue="list" aria-label="View">
      <span kuiSegmentedControlItem value="list">List</span>
      <span kuiSegmentedControlItem value="board">Board</span>
      <span kuiSegmentedControlItem value="calendar">Calendar</span>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:tabs -->

## Examples

### Icons

An item holds text, an icon, or both. An item with an icon alone needs an `aria-label`.

<!-- ::preview item="segmented-control-icons" height="360" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

### Sizes

Use the `size` prop to change the height of the control and the size of its items.

<!-- ::preview item="segmented-control-sizes" height="360" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

### Disabled

Use `disabled` on an item to keep it from being chosen, or on the control to disable every item.

<!-- ::preview item="segmented-control-disabled" height="360" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

### Controlled

Hold the value with `value` and `onValueChange` to show what is chosen elsewhere.

<!-- ::preview item="segmented-control-form" height="360" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

### In a form

Give it a `name`, and the form it is in submits the chosen item's value, as it does a radio group's. Nothing else is needed: each item holds a native radio, which a reset puts back too.

```tsx
<form>
  <SegmentedControl name="billing" defaultValue="monthly" aria-label="Billing">
    <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
    <SegmentedControlItem value="yearly">Yearly</SegmentedControlItem>
  </SegmentedControl>
</form>
```

An item's `id` goes on its radio, so a label elsewhere on the page that names it chooses it.

## API Reference

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own. The other props are the primitive's: see the [Segmented Control primitive](/docs/primitives/components/segmented-control).

### SegmentedControl

The root, a radio group. Before its items it draws the indicator, the surface behind the chosen one.

| Prop            | Type                        | Default     | Description                                                          |
| --------------- | --------------------------- | ----------- | -------------------------------------------------------------------- |
| `size`          | `"sm" \| "default" \| "lg"` | `"default"` | The height of the control and the size of its items.                 |
| `value`         | `Value`                     | -           | The chosen item's value, when the caller holds it.                   |
| `defaultValue`  | `Value`                     | -           | The item chosen at the start, when the caller does not hold `value`. |
| `onValueChange` | `(value, details) => void`  | -           | Called when another item is chosen, with its value.                  |
| `disabled`      | `boolean`                   | `false`     | Whether every item is disabled.                                      |
| `readOnly`      | `boolean`                   | `false`     | Whether it is shown as it is: focusable, and not changeable.         |
| `name`          | `string`                    | -           | The name the chosen value is submitted under, in a form.             |
| `required`      | `boolean`                   | `false`     | Whether a form needs a choice, when none is chosen at the start.     |
| `loopFocus`     | `boolean`                   | `true`      | Whether the arrow keys go round from the last item to the first.     |
| `sx`            | `Sx`                        | -           | Styles merged with the root's own.                                   |

### SegmentedControlItem

One choice, a radio.

| Prop       | Type        | Default | Description                                       |
| ---------- | ----------- | ------- | ------------------------------------------------- |
| `value`    | `unknown`   | -       | Required. The control's value while it is chosen. |
| `disabled` | `boolean`   | `false` | Whether it cannot be chosen.                      |
| `id`       | `string`    | -       | The `id` of its native radio, for a label.        |
| `children` | `ReactNode` | -       | Its text, its icon, or both.                      |
| `sx`       | `Sx`        | -       | Styles merged with the item's own.                |
