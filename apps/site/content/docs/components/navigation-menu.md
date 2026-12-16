---
title: Navigation Menu
description: A collection of links for navigating websites.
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
  [navigation, menu, links, nav, component, base, ark, vue, svelte, solid]
---

# Navigation Menu

<!-- ::preview item="navigation-menu-demo" height="472" wide="true" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="navigation-menu" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Item One</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink>Link</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Item One</NavigationMenuTrigger>
        <NavigationMenuContent>
          <NavigationMenuLink>Link</NavigationMenuLink>
        </NavigationMenuContent>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Item One</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink>Link</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Item One</NavigationMenuTrigger>
      <NavigationMenuContent>
        <NavigationMenuLink>Link</NavigationMenuLink>
      </NavigationMenuContent>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"

@Component({
  selector: "app-example",
  imports: [
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
  ],
  template: `
    <nav kuiNavigationMenu>
      <ul kuiNavigationMenuList>
        <li kuiNavigationMenuItem>
          <button kuiNavigationMenuTrigger>Item One</button>
          <div kuiNavigationMenuContent>
            <a kuiNavigationMenuLink href="#">Link</a>
          </div>
        </li>
      </ul>
    </nav>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build a `NavigationMenu`:

```text
NavigationMenu
├── NavigationMenuList
│   ├── NavigationMenuItem
│   │   ├── NavigationMenuTrigger
│   │   └── NavigationMenuContent
│   │       ├── NavigationMenuLink
│   │       └── NavigationMenuLink
│   └── NavigationMenuItem
│       └── NavigationMenuLink
└── NavigationMenuIndicator
```

## Link Component

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

Use the `render` prop to draw a link as another element, such as your router's link component, and
give a link in the bar the trigger's look with `navigationMenuTriggerStyle`.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

A link is the element you write the part on, such as your router's `<a routerLink="…">`. Give a link
in the bar the trigger's look with `navigationMenuTriggerStyle`.

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
import {
  NavigationMenuItem,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"

export function NavigationMenuDemo() {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink
        render={<a href="/docs" />}
        sx={navigationMenuTriggerStyle}
      >
        Documentation
      </NavigationMenuLink>
    </NavigationMenuItem>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import {
  NavigationMenuItem,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
</script>

<template>
  <NavigationMenuItem>
    <NavigationMenuLink :sx="navigationMenuTriggerStyle" as-child>
      <a href="/docs">Documentation</a>
    </NavigationMenuLink>
  </NavigationMenuItem>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import {
    NavigationMenuItem,
    NavigationMenuLink,
    navigationMenuTriggerStyle,
  } from "@/components/ui/navigation-menu"
</script>

<NavigationMenuItem>
  <NavigationMenuLink sx={navigationMenuTriggerStyle}>
    {#snippet asChild(props)}
      <a {...props()} href="/docs">Documentation</a>
    {/snippet}
  </NavigationMenuLink>
</NavigationMenuItem>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import {
  NavigationMenuItem,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"

export function NavigationMenuDemo() {
  return (
    <NavigationMenuItem>
      <NavigationMenuLink
        sx={navigationMenuTriggerStyle}
        asChild={(props) => (
          <a {...props()} href="/docs">
            Documentation
          </a>
        )}
      />
    </NavigationMenuItem>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import {
  NavigationMenuItem,
  NavigationMenuLink,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
```

```html
<li kuiNavigationMenuItem>
  <a kuiNavigationMenuLink href="/docs" [sx]="navigationMenuTriggerStyle">
    Documentation
  </a>
</li>
```

<!-- ::end:only -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="navigation-menu-rtl" height="472" wide="true" combinations="react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

See the [Base UI Navigation Menu](https://base-ui.com/react/components/navigation-menu#api-reference) documentation for more information.

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

### NavigationMenu

The root. It draws the popup the open item's content is shown in, below the open trigger.

| Prop      | Type                           | Default   | Description                                                             |
| --------- | ------------------------------ | --------- | ----------------------------------------------------------------------- |
| `align`   | `"start" \| "center" \| "end"` | `"start"` | Where the popup sits against the open trigger.                          |
| `sx`      | `Sx`                           | -         | Styles merged with the root's own.                                      |
| `popupSx` | `Sx`                           | -         | Styles merged over the popup's own, to restyle the popup from the page. |

<!-- ::start:only angular/ng -->

Angular's is the registry's own, in Base UI's markup: `<nav kuiNavigationMenu>`, its `<ul kuiNavigationMenuList>` of `<li kuiNavigationMenuItem>`s, each with a `<button kuiNavigationMenuTrigger>` and its `<div kuiNavigationMenuContent>`, or an `<a kuiNavigationMenuLink>`. A trigger opens its panel on hover (after 50ms) or press; the open panel shows in one popup that follows its trigger and takes the panel's size.

<!-- ::end:only -->
