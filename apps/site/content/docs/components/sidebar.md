---
title: Sidebar
description: A composable, themeable and customizable sidebar component.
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
keywords: [sidebar, component, base, aria, ark, vue, svelte, solid, angular]
---

# Sidebar

<!-- ::preview item="sidebar-demo" block="true" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" caption="A sidebar that collapses to icons." -->

On a narrow screen it opens as a sheet. Each change of its open state is written to the
`sidebar_state` cookie: read it where you render the page and pass it as `defaultOpen`, and the
sidebar starts as it was left.

Sidebars are one of the most complex components to build. They are central to any application and
often contain a lot of moving parts. This one is composable, themeable and customizable.

[Browse the Blocks Library](/blocks).

## Installation

<!-- ::installation name="sidebar" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export function Example() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent>{/* groups and menus */}</SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
      </SidebarInset>
    </SidebarProvider>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<script setup lang="ts">
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
</script>

<template>
  <SidebarProvider>
    <Sidebar collapsible="icon">
      <SidebarContent><!-- groups and menus --></SidebarContent>
    </Sidebar>
    <SidebarInset>
      <SidebarTrigger />
    </SidebarInset>
  </SidebarProvider>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<script lang="ts">
  import {
    Sidebar,
    SidebarContent,
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
  } from "@/components/ui/sidebar"
</script>

<SidebarProvider>
  <Sidebar collapsible="icon">
    <SidebarContent>
      <!-- groups and menus -->
    </SidebarContent>
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
  </SidebarInset>
</SidebarProvider>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export function Example() {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarContent>{/* groups and menus */}</SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger />
      </SidebarInset>
    </SidebarProvider>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

@Component({
  selector: "app-example",
  imports: [
    Sidebar,
    SidebarContent,
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
  ],
  template: `
    <div kuiSidebarProvider>
      <div kuiSidebar collapsible="icon">
        <div kuiSidebarContent>
          <!-- groups and menus -->
        </div>
      </div>
      <main kuiSidebarInset>
        <button kuiSidebarTrigger></button>
      </main>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build a `Sidebar` layout:

```text
SidebarProvider
├── Sidebar
│   ├── SidebarHeader
│   ├── SidebarContent
│   │   ├── SidebarGroup
│   │   │   ├── SidebarGroupLabel
│   │   │   ├── SidebarGroupAction
│   │   │   ├── SidebarGroupContent
│   │   │   └── SidebarMenu
│   │   │       ├── SidebarMenuItem
│   │   │       │   ├── SidebarMenuButton
│   │   │       │   ├── SidebarMenuAction
│   │   │       │   └── SidebarMenuBadge
│   │   │       └── SidebarMenuItem
│   │   │           ├── SidebarMenuButton
│   │   │           └── SidebarMenuSub
│   │   │               ├── SidebarMenuSubItem
│   │   │               └── SidebarMenuSubItem
│   │   └── SidebarGroup
│   │       └── SidebarMenu
│   │           ├── SidebarMenuItem
│   │           └── SidebarMenuItem
│   ├── SidebarFooter
│   └── SidebarRail
├── SidebarInset
└── SidebarTrigger
```

## Structure

- **SidebarProvider** — Handles collapsible state and provides sidebar context to child components.
- **Sidebar** — The main collapsible sidebar panel.
- **SidebarHeader** — Sticky at the top; use for branding, titles, or workspace switchers.
- **SidebarFooter** — Sticky at the bottom; use for user menus, settings, or actions.
- **SidebarContent** — Scrollable region between the header and footer.
- **SidebarGroup** — Groups related navigation with optional label, action, and content areas.
- **SidebarMenu** / **SidebarMenuItem** — Menu structure for links, badges, actions, and nested submenus.
- **SidebarRail** — A thin strip on the sidebar's edge that toggles it when pressed.
- **SidebarInset** — Wraps main content when using the `inset` variant.
- **SidebarTrigger** — Control that toggles the sidebar open or collapsed.

<!-- ::figure light="/images/sidebar-structure.png" dark="/images/sidebar-structure-dark.png" alt="Sidebar Structure" width="716" height="420" caption="Illustration from shadcn/ui's documentation (MIT)." -->

## SidebarProvider

The `SidebarProvider` component is used to provide the sidebar context to the `Sidebar` component. You should always wrap your application in a `SidebarProvider` component.

### Props

| Name           | Type                      | Description                                  |
| -------------- | ------------------------- | -------------------------------------------- |
| `defaultOpen`  | `boolean`                 | Default open state of the sidebar.           |
| `open`         | `boolean`                 | Open state of the sidebar (controlled).      |
| `onOpenChange` | `(open: boolean) => void` | Sets open state of the sidebar (controlled). |

### Width

If you have a single sidebar in your application, set its widths where they are defined: `sidebarCtx.width` and `sidebarCtx.widthIcon` (collapsed to its icons) in `lib/kirana/context.ts`, and the width of the sheet it opens as on a small screen in `sidebar.styles.ts`.

```ts showLineNumbers title="lib/kirana/context.ts"
export const sidebarCtx = defineTokens(
  "sidebarCtx",
  { width: "16rem", widthIcon: "3rem" },
  { variable: true }
)
```

```ts showLineNumbers title="components/ui/sidebar.styles.ts"
  mobile: css({
    [sidebarCtx.width]: "18rem",
    // …
  }),
```

For multiple sidebars in your application, set the tokens on each provider, through its `sx`.

```tsx showLineNumbers
import { css } from "@kirana-style/core"

import { sidebarCtx } from "@/lib/kirana/context"

const wide = css({ [sidebarCtx.width]: "20rem" })

<SidebarProvider sx={wide}>
  <Sidebar />
</SidebarProvider>
```

### Keyboard Shortcut

To trigger the sidebar, you use the `cmd+b` keyboard shortcut on Mac and `ctrl+b` on Windows.

```tsx showLineNumbers title="components/ui/sidebar.tsx"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"
```

## Sidebar

The main `Sidebar` component used to render a collapsible sidebar.

### Props

| Property      | Type                              | Description                       |
| ------------- | --------------------------------- | --------------------------------- |
| `side`        | `left` or `right`                 | The side of the sidebar.          |
| `variant`     | `sidebar`, `floating`, or `inset` | The variant of the sidebar.       |
| `collapsible` | `offcanvas`, `icon`, or `none`    | Collapsible state of the sidebar. |

| Prop        | Description                                                  |
| ----------- | ------------------------------------------------------------ |
| `offcanvas` | A collapsible sidebar that slides in from the left or right. |
| `icon`      | A sidebar that collapses to icons.                           |
| `none`      | A non-collapsible sidebar.                                   |

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words the sidebar writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part             | Prop                | Default                          | Labels key                  |
| ---------------- | ------------------- | -------------------------------- | --------------------------- |
| `Sidebar`        | `mobileTitle`       | `"Sidebar"`                      | `sidebar.mobileTitle`       |
| `Sidebar`        | `mobileDescription` | `"Displays the mobile sidebar."` | `sidebar.mobileDescription` |
| `SidebarTrigger` | `label`             | `"Toggle Sidebar"`               | `sidebar.toggle`            |
| `SidebarRail`    | `label`             | `"Toggle Sidebar"`               | `sidebar.toggle`            |

`mobileTitle` and `mobileDescription` name the sheet the sidebar is on a narrow screen, for a screen reader. `SidebarRail`'s `label` is its name and its tooltip.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words the sidebar writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                | Input               | Default                          | Labels key                  |
| ------------------- | ------------------- | -------------------------------- | --------------------------- |
| `kuiSidebar`        | `mobileTitle`       | `"Sidebar"`                      | `sidebar.mobileTitle`       |
| `kuiSidebar`        | `mobileDescription` | `"Displays the mobile sidebar."` | `sidebar.mobileDescription` |
| `kuiSidebarTrigger` | `label`             | `"Toggle Sidebar"`               | `sidebar.toggle`            |
| `kuiSidebarRail`    | `label`             | `"Toggle Sidebar"`               | `sidebar.toggle`            |

`mobileTitle` and `mobileDescription` name the sheet the sidebar is on a narrow screen, for a screen reader. `kuiSidebarRail`'s `label` is its name and its tooltip.

<!-- ::end:only -->

> **Note:** If you use the `inset` variant, remember to wrap your main content in a `SidebarInset` component.

```tsx showLineNumbers
<SidebarProvider>
  <Sidebar variant="inset" />
  <SidebarInset>
    <main>{children}</main>
  </SidebarInset>
</SidebarProvider>
```

## useSidebar

`useSidebar` is used to control the sidebar, from a component inside its provider.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx showLineNumbers
import { useSidebar } from "@/components/ui/sidebar"

export function AppSidebar() {
  const {
    state,
    open,
    setOpen,
    openMobile,
    setOpenMobile,
    isMobile,
    toggleSidebar,
  } = useSidebar()
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Its state is refs, so it can be taken apart.

```vue showLineNumbers
<script setup lang="ts">
import { useSidebar } from "@/components/ui/sidebar"

const {
  state,
  open,
  setOpen,
  openMobile,
  setOpenMobile,
  isMobile,
  toggleSidebar,
} = useSidebar()
</script>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

Read its fields where they are used: taken apart, they stop following.

```svelte showLineNumbers
<script lang="ts">
  import { useSidebar } from "@/components/ui/sidebar"

  const sidebar = useSidebar()
</script>

<p>The sidebar is {sidebar.state}.</p>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

Read its fields where they are used: taken apart, they stop following.

```tsx showLineNumbers
import { useSidebar } from "@/components/ui/sidebar"

export function SidebarState() {
  const sidebar = useSidebar()
  return <p>The sidebar is {sidebar.state}.</p>
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts showLineNumbers
import { Component } from "@angular/core"
import { useSidebar } from "@/components/ui/sidebar"

@Component({
  selector: "app-sidebar-state",
  template: `<p>The sidebar is {{ sidebar.state() }}.</p>`,
})
export class SidebarState {
  protected readonly sidebar = useSidebar()
}
```

<!-- ::end:only -->

| Property        | Type                      | Description                                   |
| --------------- | ------------------------- | --------------------------------------------- |
| `state`         | `expanded` or `collapsed` | The current state of the sidebar.             |
| `open`          | `boolean`                 | Whether the sidebar is open.                  |
| `setOpen`       | `(open: boolean) => void` | Sets the open state of the sidebar.           |
| `openMobile`    | `boolean`                 | Whether the sidebar is open on mobile.        |
| `setOpenMobile` | `(open: boolean) => void` | Sets the open state of the sidebar on mobile. |
| `isMobile`      | `boolean`                 | Whether the sidebar is on mobile.             |
| `toggleSidebar` | `() => void`              | Toggles the sidebar. Desktop and mobile.      |

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

On Angular, `useSidebar()` is called in a component or directive's constructor (or a field), and its values are signals: `state()`, `open()`, `openMobile()`, `isMobile()`. A part written in one template and projected into a `SidebarProvider` in another still finds it, around its element once drawn. `SidebarMenuButton` takes its tooltip as a string, `<button kuiSidebarMenuButton tooltip="Home">`.

<!-- ::end:only -->

## SidebarHeader

Use the `SidebarHeader` component to add a sticky header to the sidebar. The examples here style
with `css()` handles from `@kirana-style/core`; an icon, which does not read `sx`, takes them
through `props()`:

```tsx showLineNumbers
import { css, props } from "@kirana-style/core"

const styles = {
  // A chevron at the row's end.
  end: css({ marginInlineStart: "auto" }),
  // React Aria's menu, as wide as its trigger.
  menu: css({ width: { "*": null, base: "var(--trigger-width)" } }),
}
```

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx showLineNumbers title="components/app-sidebar.tsx"
<Sidebar>
  <SidebarHeader>
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton />}>
            Select Workspace
            <ChevronDown {...props(styles.end)} />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>
              <span>Acme Inc</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarHeader>
</Sidebar>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx showLineNumbers title="components/app-sidebar.tsx"
<Sidebar>
  <SidebarHeader>
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenuTrigger>
          <SidebarMenuButton>
            Select Workspace
            <ChevronDown {...props(styles.end)} />
          </SidebarMenuButton>
          <DropdownMenu sx={styles.menu}>
            <DropdownMenuItem>
              <span>Acme Inc</span>
            </DropdownMenuItem>
          </DropdownMenu>
        </DropdownMenuTrigger>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarHeader>
</Sidebar>
```

<!-- ::end:only -->

## SidebarFooter

Use the `SidebarFooter` component to add a sticky footer to the sidebar.

```tsx showLineNumbers
<Sidebar>
  <SidebarFooter>
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton>
          <UserIcon /> Username
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  </SidebarFooter>
</Sidebar>
```

## SidebarContent

The `SidebarContent` component is used to wrap the content of the sidebar. This is where you add your `SidebarGroup` components. It is scrollable.

```tsx showLineNumbers
<Sidebar>
  <SidebarContent>
    <SidebarGroup />
    <SidebarGroup />
  </SidebarContent>
</Sidebar>
```

## SidebarGroup

Use the `SidebarGroup` component to create a section within the sidebar.

A `SidebarGroup` has a `SidebarGroupLabel`, a `SidebarGroupContent` and an optional `SidebarGroupAction`. An icon-only action names itself for screen readers with `visuallyHidden` (`@/components/ui/visually-hidden.styles`).

```tsx showLineNumbers
<SidebarGroup>
  <SidebarGroupLabel>Application</SidebarGroupLabel>
  <SidebarGroupAction>
    <PlusIcon /> <span sx={visuallyHidden}>Add Project</span>
  </SidebarGroupAction>
  <SidebarGroupContent></SidebarGroupContent>
</SidebarGroup>
```

To make a `SidebarGroup` collapsible, wrap it in a `Collapsible`. The collapsible anchors
`collapsibleScope`, which its chevron reads to turn while it is open (`OPEN`, from
`@/components/ui/collapsible.styles`):

```tsx showLineNumbers
const chevron = css({
  marginInlineStart: "auto",
  transitionProperty: "rotate",
  transitionDuration: duration[150],
  rotate: { [OPEN.base]: "180deg" }, // OPEN.aria on React Aria
})
```

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx showLineNumbers
<Collapsible defaultOpen sx={collapsibleScope.anchor}>
  <SidebarGroup>
    <SidebarGroupLabel render={<CollapsibleTrigger />}>
      Help
      <ChevronDown {...props(chevron)} />
    </SidebarGroupLabel>
    <CollapsibleContent>
      <SidebarGroupContent />
    </CollapsibleContent>
  </SidebarGroup>
</Collapsible>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx showLineNumbers
<Collapsible defaultExpanded sx={collapsibleScope.anchor}>
  <SidebarGroup>
    <SidebarGroupLabel elementType={CollapsibleTrigger}>
      Help
      <ChevronDown {...props(chevron)} />
    </SidebarGroupLabel>
    <CollapsibleContent>
      <SidebarGroupContent />
    </CollapsibleContent>
  </SidebarGroup>
</Collapsible>
```

<!-- ::end:only -->

## SidebarMenu

The `SidebarMenu` component is used for building a menu within a `SidebarGroup`.

<!-- ::figure light="/images/sidebar-menu.png" dark="/images/sidebar-menu-dark.png" alt="Sidebar Menu" width="716" height="420" caption="Illustration from shadcn/ui's documentation (MIT)." -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx showLineNumbers
<SidebarMenu>
  {projects.map((project) => (
    <SidebarMenuItem key={project.name}>
      <SidebarMenuButton render={<a href={project.url} />}>
        <project.icon />
        <span>{project.name}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  ))}
</SidebarMenu>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx showLineNumbers
<SidebarMenu>
  {projects.map((project) => (
    <SidebarMenuItem key={project.name}>
      <SidebarMenuButton href={project.url}>
        <project.icon />
        <span>{project.name}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  ))}
</SidebarMenu>
```

<!-- ::end:only -->

## SidebarMenuButton

The `SidebarMenuButton` component is used to render a menu button within a `SidebarMenuItem`.

<!-- ::start:only react/kirana,react/base,react/uisdk -->

By default, the `SidebarMenuButton` renders a button but you can use the `render` prop to render a different component such as a `Link` or an `a` tag.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

By default, the `SidebarMenuButton` renders a button, but passing an `href` prop renders it as a link instead.

<!-- ::end:only -->

Use the `isActive` prop to mark a menu item as active.

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx showLineNumbers
<SidebarMenuButton render={<a href="#" />} isActive>
  Home
</SidebarMenuButton>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx showLineNumbers
<SidebarMenuButton href="#" isActive>
  Home
</SidebarMenuButton>
```

<!-- ::end:only -->

## SidebarMenuAction

The `SidebarMenuAction` component is used to render a menu action within a `SidebarMenuItem`.

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx showLineNumbers
<SidebarMenuItem>
  <SidebarMenuButton render={<a href="#" />}>
    <Home />
    <span>Home</span>
  </SidebarMenuButton>
  <SidebarMenuAction>
    <PlusIcon /> <span sx={visuallyHidden}>Add Project</span>
  </SidebarMenuAction>
</SidebarMenuItem>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx showLineNumbers
<SidebarMenuItem>
  <SidebarMenuButton href="#">
    <Home />
    <span>Home</span>
  </SidebarMenuButton>
  <SidebarMenuAction>
    <PlusIcon /> <span sx={visuallyHidden}>Add Project</span>
  </SidebarMenuAction>
</SidebarMenuItem>
```

<!-- ::end:only -->

## SidebarMenuSub

The `SidebarMenuSub` component is used to render a submenu within a `SidebarMenu`.

```tsx showLineNumbers
<SidebarMenuItem>
  <SidebarMenuButton />
  <SidebarMenuSub>
    <SidebarMenuSubItem>
      <SidebarMenuSubButton />
    </SidebarMenuSubItem>
  </SidebarMenuSub>
</SidebarMenuItem>
```

## SidebarMenuBadge

The `SidebarMenuBadge` component is used to render a badge within a `SidebarMenuItem`.

```tsx showLineNumbers
<SidebarMenuItem>
  <SidebarMenuButton />
  <SidebarMenuBadge>24</SidebarMenuBadge>
</SidebarMenuItem>
```

## SidebarMenuSkeleton

The `SidebarMenuSkeleton` component is used to render a skeleton for a `SidebarMenu`.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx showLineNumbers
<SidebarMenu>
  {Array.from({ length: 5 }).map((_, index) => (
    <SidebarMenuItem key={index}>
      <SidebarMenuSkeleton />
    </SidebarMenuItem>
  ))}
</SidebarMenu>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue showLineNumbers
<template>
  <SidebarMenu>
    <SidebarMenuItem v-for="index in 5" :key="index">
      <SidebarMenuSkeleton />
    </SidebarMenuItem>
  </SidebarMenu>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte showLineNumbers
<SidebarMenu>
  {#each { length: 5 } as _, index (index)}
    <SidebarMenuItem>
      <SidebarMenuSkeleton />
    </SidebarMenuItem>
  {/each}
</SidebarMenu>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx showLineNumbers
<SidebarMenu>
  <For each={[1, 2, 3, 4, 5]}>
    {() => (
      <SidebarMenuItem>
        <SidebarMenuSkeleton />
      </SidebarMenuItem>
    )}
  </For>
</SidebarMenu>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```html showLineNumbers
<ul kuiSidebarMenu>
  @for (row of [1, 2, 3, 4, 5]; track row) {
  <li kuiSidebarMenuItem>
    <div kuiSidebarMenuSkeleton></div>
  </li>
  }
</ul>
```

<!-- ::end:only -->

## SidebarTrigger

Use the `SidebarTrigger` component to render a button that toggles the sidebar.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx showLineNumbers
import { useSidebar } from "@/components/ui/sidebar"

export function CustomTrigger() {
  const { toggleSidebar } = useSidebar()

  return <button onClick={toggleSidebar}>Toggle Sidebar</button>
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue showLineNumbers
<script setup lang="ts">
import { useSidebar } from "@/components/ui/sidebar"

const { toggleSidebar } = useSidebar()
</script>

<template>
  <button type="button" @click="toggleSidebar">Toggle Sidebar</button>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte showLineNumbers
<script lang="ts">
  import { useSidebar } from "@/components/ui/sidebar"

  const { toggleSidebar } = useSidebar()
</script>

<button type="button" onclick={toggleSidebar}>Toggle Sidebar</button>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx showLineNumbers
import { useSidebar } from "@/components/ui/sidebar"

export function CustomTrigger() {
  const { toggleSidebar } = useSidebar()

  return (
    <button type="button" onClick={toggleSidebar}>
      Toggle Sidebar
    </button>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts showLineNumbers
import { Component } from "@angular/core"
import { useSidebar } from "@/components/ui/sidebar"

@Component({
  selector: "app-custom-trigger",
  template: `
    <button type="button" (click)="sidebar.toggleSidebar()">
      Toggle Sidebar
    </button>
  `,
})
export class CustomTrigger {
  protected readonly sidebar = useSidebar()
}
```

<!-- ::end:only -->

## SidebarRail

The `SidebarRail` component is used to render a rail within a `Sidebar`. This rail can be used to toggle the sidebar.

```tsx showLineNumbers
<Sidebar>
  <SidebarHeader />
  <SidebarContent>
    <SidebarGroup />
  </SidebarContent>
  <SidebarFooter />
  <SidebarRail />
</Sidebar>
```

## Controlled Sidebar

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

Use the `open` and `onOpenChange` props to control the sidebar.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Use `v-model:open` to control the sidebar.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Use `[(open)]` to control the sidebar.

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx showLineNumbers
export function AppSidebar() {
  const [open, setOpen] = React.useState(false)

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <Sidebar />
    </SidebarProvider>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue showLineNumbers
<script setup lang="ts">
import { ref } from "vue"

import { Sidebar, SidebarProvider } from "@/components/ui/sidebar"

const open = ref(false)
</script>

<template>
  <SidebarProvider v-model:open="open">
    <Sidebar />
  </SidebarProvider>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte showLineNumbers
<script lang="ts">
  import { Sidebar, SidebarProvider } from "@/components/ui/sidebar"

  let open = $state(false)
</script>

<SidebarProvider {open} onOpenChange={(next) => (open = next)}>
  <Sidebar />
</SidebarProvider>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx showLineNumbers
import { createSignal } from "solid-js"

import { Sidebar, SidebarProvider } from "@/components/ui/sidebar"

export function AppSidebar() {
  const [open, setOpen] = createSignal(false)

  return (
    <SidebarProvider open={open()} onOpenChange={setOpen}>
      <Sidebar />
    </SidebarProvider>
  )
}
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts showLineNumbers
import { Component, signal } from "@angular/core"

import { Sidebar, SidebarProvider } from "@/components/ui/sidebar"

@Component({
  selector: "app-sidebar",
  imports: [Sidebar, SidebarProvider],
  template: `
    <div kuiSidebarProvider [(open)]="open">
      <div kuiSidebar></div>
    </div>
  `,
})
export class AppSidebar {
  protected readonly open = signal(false)
}
```

<!-- ::end:only -->

## Theming

We use the following tokens to theme the sidebar, each a `light-dark()` pair. These are Neutral's: the base colour sets the sidebar's surface, text, accent, border and ring, and the theme its primary, as they set every other colour (see [Colours and theming](/docs/design-system/theming)).

```ts showLineNumbers title="lib/kirana/neutral.ts"
sidebar: "light-dark(oklch(0.985 0 0), oklch(0.205 0 0))",
sidebarForeground: "light-dark(oklch(0.145 0 0), oklch(0.985 0 0))",
sidebarPrimary: "light-dark(oklch(0.205 0 0), oklch(0.488 0.243 264.376))",
sidebarPrimaryForeground: "oklch(0.985 0 0)",
sidebarAccent: "light-dark(oklch(0.97 0 0), oklch(0.269 0 0))",
sidebarAccentForeground: "light-dark(oklch(0.205 0 0), oklch(0.985 0 0))",
sidebarBorder: "light-dark(oklch(0.922 0 0), oklch(1 0 0 / 10%))",
sidebarRing: "light-dark(oklch(0.708 0 0), oklch(0.556 0 0))",
```

A style reads them as `theme.sidebar`, `theme.sidebarForeground` and so on (`lib/kirana/tokens.ts`).

## Styling

Here are some tips for styling the sidebar based on different states. `sidebar.styles.ts` exports
the states its parts read: `COLLAPSED` (collapsed to its icons) and `sidebarMenuButton`, the
relation a menu button anchors, which an action beside it reads.

```tsx showLineNumbers
import { css } from "@kirana-style/core"

import { COLLAPSED, sidebarMenuButton } from "@/components/ui/sidebar.styles"

const styles = {
  // Hidden while the sidebar is collapsed to its icons.
  group: css({ display: { [COLLAPSED]: "none" } }),
  // Shown beside the active menu button.
  action: css({
    opacity: { [sidebarMenuButton.after('[data-active="true"]')]: 1 },
  }),
}
```

```tsx
<Sidebar collapsible="icon">
  <SidebarContent>
    <SidebarGroup sx={styles.group} />
  </SidebarContent>
</Sidebar>
```

```tsx
<SidebarMenuItem>
  <SidebarMenuButton />
  <SidebarMenuAction sx={styles.action} />
</SidebarMenuItem>
```

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="sidebar-rtl" block="true" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->
