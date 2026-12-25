---
title: Menubar
description: A visually persistent menu common in desktop applications that provides quick access to a consistent set of commands.
section: components
variants:
  [
    react/kirana,
    react/base,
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
    menubar,
    menu,
    desktop,
    commands,
    component,
    base,
    ark,
    reka,
    bits,
    vue,
    svelte,
    solid,
    angular,
  ]
---

# Menubar

<!-- ::preview item="menubar-demo" height="492" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="menubar" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"
```

```tsx
<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarGroup>
        <MenubarItem>
          New Tab <MenubarShortcut>⌘T</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>New Window</MenubarItem>
      </MenubarGroup>
      <MenubarSeparator />
      <MenubarGroup>
        <MenubarItem>Share</MenubarItem>
        <MenubarItem>Print</MenubarItem>
      </MenubarGroup>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"
</script>

<template>
  <Menubar>
    <MenubarMenu>
      <MenubarTrigger>File</MenubarTrigger>
      <MenubarContent>
        <MenubarGroup>
          <MenubarItem>
            New Tab <MenubarShortcut>⌘T</MenubarShortcut>
          </MenubarItem>
          <MenubarItem>New Window</MenubarItem>
        </MenubarGroup>
        <MenubarSeparator />
        <MenubarGroup>
          <MenubarItem>Share</MenubarItem>
          <MenubarItem>Print</MenubarItem>
        </MenubarGroup>
      </MenubarContent>
    </MenubarMenu>
  </Menubar>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import {
    Menubar,
    MenubarContent,
    MenubarGroup,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarShortcut,
    MenubarTrigger,
  } from "@/components/ui/menubar"
</script>

<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarGroup>
        <MenubarItem>New Tab <MenubarShortcut>⌘T</MenubarShortcut></MenubarItem>
        <MenubarItem>New Window</MenubarItem>
      </MenubarGroup>
      <MenubarSeparator />
      <MenubarGroup>
        <MenubarItem>Share</MenubarItem>
        <MenubarItem>Print</MenubarItem>
      </MenubarGroup>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

;<Menubar>
  <MenubarMenu>
    <MenubarTrigger>File</MenubarTrigger>
    <MenubarContent>
      <MenubarGroup>
        <MenubarItem>
          New Tab <MenubarShortcut>⌘T</MenubarShortcut>
        </MenubarItem>
        <MenubarItem>New Window</MenubarItem>
      </MenubarGroup>
      <MenubarSeparator />
      <MenubarGroup>
        <MenubarItem>Share</MenubarItem>
        <MenubarItem>Print</MenubarItem>
      </MenubarGroup>
    </MenubarContent>
  </MenubarMenu>
</Menubar>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  Menubar,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarTrigger,
} from "@/components/ui/menubar"

@Component({
  selector: "app-example",
  imports: [
    Menubar,
    MenubarContent,
    MenubarGroup,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarShortcut,
    MenubarTrigger,
  ],
  template: `
    <div kuiMenubar>
      <ng-container kuiMenubarMenu>
        <button kuiMenubarTrigger>File</button>
        <div kuiMenubarContent>
          <div kuiMenubarGroup>
            <div kuiMenubarItem>New Tab <span kuiMenubarShortcut>⌘T</span></div>
            <div kuiMenubarItem>New Window</div>
          </div>
          <div kuiMenubarSeparator></div>
          <div kuiMenubarGroup>
            <div kuiMenubarItem>Share</div>
            <div kuiMenubarItem>Print</div>
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build a `Menubar`:

```text
Menubar
├── MenubarMenu
│   ├── MenubarTrigger
│   └── MenubarContent
│       ├── MenubarGroup
│       │   ├── MenubarLabel
│       │   ├── MenubarItem
│       │   └── MenubarItem
│       ├── MenubarSeparator
│       ├── MenubarGroup
│       │   ├── MenubarLabel
│       │   ├── MenubarCheckboxItem
│       │   └── MenubarCheckboxItem
│       ├── MenubarSeparator
│       ├── MenubarGroup
│       │   ├── MenubarLabel
│       │   └── MenubarRadioGroup
│       │       ├── MenubarRadioItem
│       │       └── MenubarRadioItem
│       └── MenubarSub
│           ├── MenubarSubTrigger
│           └── MenubarSubContent
│               └── MenubarGroup
│                   ├── MenubarLabel
│                   ├── MenubarItem
│                   └── MenubarItem
└── MenubarMenu
    ├── MenubarTrigger
    └── MenubarContent
        └── MenubarGroup
            ├── MenubarLabel
            ├── MenubarItem
            └── MenubarItem
```

## Checkbox

Use `MenubarCheckboxItem` for toggleable options.

<!-- ::preview item="menubar-checkbox" height="360" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Radio

Use `MenubarRadioGroup` and `MenubarRadioItem` for single-select options.

<!-- ::preview item="menubar-radio" height="436" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Submenu

Use `MenubarSub`, `MenubarSubTrigger`, and `MenubarSubContent` for nested menus.

<!-- ::preview item="menubar-submenu" height="360" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## With Icons

<!-- ::preview item="menubar-icons" height="360" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="menubar-rtl" height="532" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base -->

See the [Base UI Menubar](https://base-ui.com/react/components/menubar#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See the primitives' [Menubar](/docs/primitives/components/menubar) page.

<!-- ::end:only -->

<!-- ::start:only vue/ark,svelte/ark,solid/ark -->

Ark UI has no menubar, so the bar is the registry's own around Ark UI's menus, and behaves as Base
UI's: the triggers are one tab stop, the arrow keys moving between them (round the ends unless
`loopFocus` is off); once a menu is open, the pointer on another trigger opens that one, and the
left and right arrows in an open menu move to the menu beside. Each menu is Dropdown Menu's and
takes that part's props.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Menu](https://ark-ui.com/vue/docs/components/menu#api-reference) documentation for the menus.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Menu](https://ark-ui.com/svelte/docs/components/menu#api-reference) documentation for the menus.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Menu](https://ark-ui.com/solid/docs/components/menu#api-reference) documentation for the menus.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

The bar is Reka UI's: `v-model` on `Menubar` is the open menu's `value`, which `MenubarMenu` takes, and a menu's open state is the bar's, so a menu takes no `v-model:open`. The arrow keys go round from the last menu to the first, as Base UI's do (`:loop="false"` stops them). The other parts take their Dropdown Menu counterparts' props. See the [Reka UI Menubar](https://reka-ui.com/docs/components/menubar#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

The bar is Bits UI's: `bind:value` on `Menubar` is the open menu's `value`, which `MenubarMenu` takes, and a menu's open state is the bar's, so a menu takes no `open`. The other parts take their Dropdown Menu counterparts' props. See the [Bits UI Menubar](https://bits-ui.com/docs/components/menubar#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only react/uisdk -->

See the [UI SDK Menubar](https://ui-sdk.dev/docs/react/components/menubar) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

Each menu is Dropdown Menu's and joins the bar around it, taking that part's props. See the [UI SDK Menubar](https://ui-sdk.dev/docs/vue/components/menubar) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

Each menu is Dropdown Menu's and joins the bar around it, taking that part's props. See the [UI SDK Menubar](https://ui-sdk.dev/docs/svelte/components/menubar) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

Each menu is Dropdown Menu's and joins the bar around it, taking that part's props. See the [UI SDK Menubar](https://ui-sdk.dev/docs/solid/components/menubar) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

Angular's menubar is the registry's own, on the same menus as Dropdown Menu, and behaves as Base
UI's: the triggers are one tab stop, the arrow keys moving between them; once a menu is open, the
pointer on another trigger opens that one, and the left and right arrows in an open menu move to the
menu beside. Each part takes the inputs of its Dropdown Menu counterpart (`MenubarContent`'s
`side`, `align`, `sideOffset` and `alignOffset`, an item's `inset`, `variant` and `disabled`, a
checkbox item's `[(checked)]`, a radio group's `[(value)]`). See the
[Base UI Menubar](https://base-ui.com/react/components/menubar#api-reference) documentation for how
it behaves.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.
