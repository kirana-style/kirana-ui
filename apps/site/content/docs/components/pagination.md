---
title: Pagination
description: Pagination with page navigation, next and previous links.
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
    pagination,
    pages,
    navigation,
    component,
    base,
    aria,
    ark,
    vue,
    svelte,
    solid,
  ]
---

# Pagination

<!-- ::preview item="pagination-demo" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="pagination" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="#" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#" isActive>
        2
      </PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">3</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious href="#" />
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#">1</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#" is-active>2</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationLink href="#">3</PaginationLink>
      </PaginationItem>
      <PaginationItem>
        <PaginationEllipsis />
      </PaginationItem>
      <PaginationItem>
        <PaginationNext href="#" />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="#" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#" isActive>2</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">3</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href="#" />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#" isActive>
        2
      </PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href="#">3</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href="#" />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

@Component({
  selector: "app-example",
  imports: [
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
  ],
  template: `
    <nav kuiPagination>
      <ul kuiPaginationContent>
        <li kuiPaginationItem>
          <a kuiPaginationPrevious href="#"></a>
        </li>
        <li kuiPaginationItem>
          <a kuiPaginationLink href="#">1</a>
        </li>
        <li kuiPaginationItem>
          <a kuiPaginationLink href="#" isActive>2</a>
        </li>
        <li kuiPaginationItem>
          <a kuiPaginationLink href="#">3</a>
        </li>
        <li kuiPaginationItem>
          <span kuiPaginationEllipsis></span>
        </li>
        <li kuiPaginationItem>
          <a kuiPaginationNext href="#"></a>
        </li>
      </ul>
    </nav>
  `,
})
export class Example {}
```

<!-- ::end:only -->

A page's link with an `href` is a link. Without one it goes nowhere, so it is a
`<button type="button">`, drawn the same and still reached by the keyboard, for a pagination that
moves between pages in the page's own state.

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

On Angular the element is yours: write `<button kuiPaginationLink>` (or `kuiPaginationPrevious`,
`kuiPaginationNext`) for one that goes nowhere.

<!-- ::end:only -->

## Composition

Use the following composition to build a `Pagination`:

```text
Pagination
└── PaginationContent
    ├── PaginationItem
    │   └── PaginationPrevious
    ├── PaginationItem
    │   └── PaginationLink
    ├── PaginationItem
    │   └── PaginationEllipsis
    └── PaginationItem
        └── PaginationNext
```

## Simple

A simple pagination with only page numbers.

<!-- ::preview item="pagination-simple" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Icons Only

Use just the previous and next buttons without page numbers. This is useful for data tables with a rows per page selector.

<!-- ::preview item="pagination-icons-only" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="pagination-rtl" height="300" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

`PaginationLink` is a `Button` drawn on a link: it takes the link's props, `isActive` for the
current page (drawn `outline`, the others `ghost`) and Button's `size` (`icon` by default).
`PaginationPrevious` and `PaginationNext` take `text` for their label, shown from `sm` up.

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words Pagination writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                 | Prop    | Default                 | Labels key                 |
| -------------------- | ------- | ----------------------- | -------------------------- |
| `Pagination`         | `label` | `"pagination"`          | `pagination.label`         |
| `PaginationPrevious` | `text`  | `"Previous"`            | `pagination.previous`      |
| `PaginationPrevious` | `label` | `"Go to previous page"` | `pagination.previousLabel` |
| `PaginationNext`     | `text`  | `"Next"`                | `pagination.next`          |
| `PaginationNext`     | `label` | `"Go to next page"`     | `pagination.nextLabel`     |
| `PaginationEllipsis` | `label` | `"More pages"`          | `pagination.more`          |

`text` is the words a link shows, `label` the name a screen reader announces.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words Pagination writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                    | Input   | Default                 | Labels key                 |
| ----------------------- | ------- | ----------------------- | -------------------------- |
| `kuiPagination`         | `label` | `"pagination"`          | `pagination.label`         |
| `kuiPaginationPrevious` | `text`  | `"Previous"`            | `pagination.previous`      |
| `kuiPaginationPrevious` | `label` | `"Go to previous page"` | `pagination.previousLabel` |
| `kuiPaginationNext`     | `text`  | `"Next"`                | `pagination.next`          |
| `kuiPaginationNext`     | `label` | `"Go to next page"`     | `pagination.nextLabel`     |
| `kuiPaginationEllipsis` | `label` | `"More pages"`          | `pagination.more`          |

`text` is the words a link shows, `label` the name a screen reader announces.

<!-- ::end:only -->
