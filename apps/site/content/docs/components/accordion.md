---
title: Accordion
description: A vertically stacked set of interactive headings that each reveal a section of content.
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
  [accordion, disclosure, collapsible, component, base, aria, ark, vue, svelte]
---

# Accordion

<!-- ::preview item="accordion-demo" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="accordion" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
```

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
<Accordion defaultValue={["item-1"]}>
  <AccordionItem value="item-1">
    <AccordionTrigger>Is it accessible?</AccordionTrigger>
    <AccordionContent>
      Yes. It adheres to the WAI-ARIA design pattern.
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
<Accordion defaultExpandedKeys={["item-1"]}>
  <AccordionItem id="item-1">
    <AccordionTrigger>Is it accessible?</AccordionTrigger>
    <AccordionContent>
      Yes. It adheres to the WAI-ARIA design pattern.
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Accordion :default-value="['item-1']">
    <AccordionItem value="item-1">
      <AccordionTrigger>Is it accessible?</AccordionTrigger>
      <AccordionContent>
        Yes. It adheres to the WAI-ARIA design pattern.
      </AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Accordion defaultValue={["item-1"]}>
  <AccordionItem value="item-1">
    <AccordionTrigger>Is it accessible?</AccordionTrigger>
    <AccordionContent>
      Yes. It adheres to the WAI-ARIA design pattern.
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Accordion defaultValue={["item-1"]}>
  <AccordionItem value="item-1">
    <AccordionTrigger>Is it accessible?</AccordionTrigger>
    <AccordionContent>
      Yes. It adheres to the WAI-ARIA design pattern.
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

@Component({
  selector: "app-example",
  imports: [Accordion, AccordionContent, AccordionItem, AccordionTrigger],
  template: `
    <div kuiAccordion [defaultValue]="['item-1']">
      <div kuiAccordionItem value="item-1">
        <h3 kuiAccordionTrigger>Is it accessible?</h3>
        <div kuiAccordionContent>
          Yes. It adheres to the WAI-ARIA design pattern.
        </div>
      </div>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build an `Accordion`:

```text
Accordion
├── AccordionItem
│   ├── AccordionTrigger
│   └── AccordionContent
└── AccordionItem
    ├── AccordionTrigger
    └── AccordionContent
```

## Basic

A basic accordion that shows one item at a time. The first item is open by default.

<!-- ::preview item="accordion-basic" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Multiple

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `multiple` prop to allow multiple items to be open at the same time.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use the `allowsMultipleExpanded` prop to allow multiple items to be open at the same time.

<!-- ::end:only -->

<!-- ::preview item="accordion-multiple" height="450" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Disabled

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Use the `disabled` prop on `AccordionItem` to disable individual items.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Use the `isDisabled` prop on `AccordionItem` to disable individual items.

<!-- ::end:only -->

<!-- ::preview item="accordion-disabled" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Borders

Give the `Accordion` a border and each `AccordionItem` a bottom border, none on the last, through
`sx` to draw lines around the items.

<!-- ::preview item="accordion-borders" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Card

Wrap the `Accordion` in a `Card` component.

<!-- ::preview item="accordion-card" height="435" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="accordion-rtl" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI Accordion](https://base-ui.com/react/components/accordion#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria DisclosureGroup](https://react-aria.adobe.com/DisclosureGroup#api) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Accordion](https://ark-ui.com/vue/docs/components/accordion#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Accordion](https://reka-ui.com/docs/components/accordion#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Accordion](https://ark-ui.com/svelte/docs/components/accordion#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Accordion](https://bits-ui.com/docs/components/accordion#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Accordion](https://ark-ui.com/solid/docs/components/accordion#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

See the [ng-primitives Accordion](https://angularprimitives.dev/primitives/accordion) documentation.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.
