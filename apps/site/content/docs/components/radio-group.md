---
title: Radio Group
description: A set of checkable buttons—known as radio buttons—where no more than one of the buttons can be checked at a time.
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
  [radio, radio group, form, field, component, base, aria, ark, vue, svelte]
---

# Radio Group

<!-- ::preview item="radio-group-demo" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="radio-group" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import { css } from "@kirana-style/core"

import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

const styles = {
  option: css({ display: "flex", alignItems: "center", gap: "0.75rem" }),
}
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<RadioGroup defaultValue="option-one">
  <div sx={styles.option}>
    <RadioGroupItem value="option-one" id="option-one" />
    <Label htmlFor="option-one">Option One</Label>
  </div>
  <div sx={styles.option}>
    <RadioGroupItem value="option-two" id="option-two" />
    <Label htmlFor="option-two">Option Two</Label>
  </div>
</RadioGroup>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <RadioGroup default-value="option-one">
    <div :sx="styles.option">
      <RadioGroupItem value="option-one" id="option-one" />
      <Label for="option-one">Option One</Label>
    </div>
    <div :sx="styles.option">
      <RadioGroupItem value="option-two" id="option-two" />
      <Label for="option-two">Option Two</Label>
    </div>
  </RadioGroup>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<RadioGroup defaultValue="option-one">
  <div sx={styles.option}>
    <RadioGroupItem value="option-one" id="option-one" />
    <Label for="option-one">Option One</Label>
  </div>
  <div sx={styles.option}>
    <RadioGroupItem value="option-two" id="option-two" />
    <Label for="option-two">Option Two</Label>
  </div>
</RadioGroup>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<RadioGroup defaultValue="option-one">
  <div sx={styles.option}>
    <RadioGroupItem value="option-one" id="option-one" />
    <Label for="option-one">Option One</Label>
  </div>
  <div sx={styles.option}>
    <RadioGroupItem value="option-two" id="option-two" />
    <Label for="option-two">Option Two</Label>
  </div>
</RadioGroup>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

@Component({
  selector: "app-example",
  imports: [Label, RadioGroup, RadioGroupItem, SxDirective],
  template: `
    <div kuiRadioGroup defaultValue="option-one">
      <div [sx]="styles.option">
        <span kuiRadioGroupItem value="option-one" id="option-one"></span>
        <label kuiLabel for="option-one">Option One</label>
      </div>
      <div [sx]="styles.option">
        <span kuiRadioGroupItem value="option-two" id="option-two"></span>
        <label kuiLabel for="option-two">Option Two</label>
      </div>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build a `RadioGroup`:

```text
RadioGroup
├── RadioGroupItem
└── RadioGroupItem
```

## Description

Radio group items with a description using the `Field` component.

<!-- ::preview item="radio-group-description" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Choice Card

Use `FieldLabel` to wrap the entire `Field` for a clickable card-style selection.

<!-- ::preview item="radio-group-choice-card" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Fieldset

Use `FieldSet` and `FieldLegend` to group radio items with a label and description.

<!-- ::preview item="radio-group-fieldset" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Disabled

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `disabled` prop on `RadioGroup` to disable all items.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use the `isDisabled` prop on `RadioGroup` to disable all items.

<!-- ::end:only -->

<!-- ::preview item="radio-group-disabled" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Invalid

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use `aria-invalid` on `RadioGroupItem` and `data-invalid` on `Field` to show validation errors.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use `isInvalid` on `RadioGroupItem` and `data-invalid` on `Field` to show validation errors.

<!-- ::end:only -->

<!-- ::preview item="radio-group-invalid" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="radio-group-rtl" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI Radio Group](https://base-ui.com/react/components/radio-group#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria Radio Group](https://react-aria.adobe.com/RadioGroup#api) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Radio Group](https://ark-ui.com/vue/docs/components/radio-group#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Radio Group](https://reka-ui.com/docs/components/radio-group#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Radio Group](https://ark-ui.com/svelte/docs/components/radio-group#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Radio Group](https://bits-ui.com/docs/components/radio-group#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Radio Group](https://ark-ui.com/solid/docs/components/radio-group#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

See the [ng-primitives Radio Group](https://angularprimitives.dev/primitives/radio-group) documentation.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.
