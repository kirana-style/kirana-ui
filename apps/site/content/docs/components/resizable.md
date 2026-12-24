---
title: Resizable
description: Accessible resizable panel groups and layouts with keyboard support.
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
  [resizable, panels, split, layout, component, base, aria, ark, vue, svelte]
---

# Resizable

<!-- ::preview item="resizable-demo" height="320" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## About

<!-- ::start:only react/base,react/aria,react/uisdk -->

The `Resizable` component is built on top of
[react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) by
[bvaughn](https://github.com/bvaughn).

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

The resizable is built on Ark UI's [Splitter](https://ark-ui.com/vue/docs/components/splitter).

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

The resizable is built on Ark UI's [Splitter](https://ark-ui.com/svelte/docs/components/splitter).

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

The resizable is built on Ark UI's [Splitter](https://ark-ui.com/solid/docs/components/splitter).

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

The resizable is built on Reka UI's [Splitter](https://reka-ui.com/docs/components/splitter).

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

The resizable is built on [PaneForge](https://paneforge.com).

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

The resizable is built on UI SDK's [Resizable](https://ui-sdk.dev/docs/vue/components/resizable).

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

The resizable is built on UI SDK's [Resizable](https://ui-sdk.dev/docs/svelte/components/resizable).

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

The resizable is built on UI SDK's [Resizable](https://ui-sdk.dev/docs/solid/components/resizable).

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

The resizable is built on UI SDK's [Resizable](https://ui-sdk.dev/docs/angular/components/resizable).

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

The resizable is the registry's own on Angular: panels sized in percent, and a handle between them moved by the pointer or the arrow keys.

<!-- ::end:only -->

<!-- ::start:only react/kirana -->

The `Resizable` component is built on Kirana Primitives' [Resizable](/docs/primitives/components/resizable). A panel's `defaultSize`, `minSize` and `maxSize` are shares of the group (`"25%"`) or lengths (`"200px"`), and a panel can be `collapsible`; a group takes `defaultLayout` and `onLayoutChange` by panel id.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

The resizable is built on Kirana Primitives' [Resizable](/docs/primitives/components/resizable).

<!-- ::end:only -->

## Installation

<!-- ::installation name="resizable" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<ResizablePanelGroup orientation="horizontal">
  <ResizablePanel>One</ResizablePanel>
  <ResizableHandle />
  <ResizablePanel>Two</ResizablePanel>
</ResizablePanelGroup>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<!-- The group names the panels, and each handle the two it sits between. -->
<template>
  <ResizablePanelGroup
    :panels="[{ id: 'one' }, { id: 'two' }]"
    :default-size="[50, 50]"
    orientation="horizontal"
  >
    <ResizablePanel id="one">One</ResizablePanel>
    <ResizableHandle id="one:two" />
    <ResizablePanel id="two">Two</ResizablePanel>
  </ResizablePanelGroup>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<!-- The group names its panels. -->
<ResizablePanelGroup
  panels={[{ id: "one" }, { id: "two" }]}
  defaultSize={[50, 50]}
  orientation="horizontal"
>
  <ResizablePanel id="one">One</ResizablePanel>
  <ResizableHandle id="one:two" />
  <ResizablePanel id="two">Two</ResizablePanel>
</ResizablePanelGroup>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
{
  /* Ark's Splitter names the panels on the group, and each handle the two it sits between. */
}
;<ResizablePanelGroup
  panels={[{ id: "one" }, { id: "two" }]}
  defaultSize={[50, 50]}
  orientation="horizontal"
>
  <ResizablePanel id="one">One</ResizablePanel>
  <ResizableHandle id="one:two" />
  <ResizablePanel id="two">Two</ResizablePanel>
</ResizablePanelGroup>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

@Component({
  selector: "app-example",
  imports: [ResizableHandle, ResizablePanel, ResizablePanelGroup],
  template: `
    <div kuiResizablePanelGroup orientation="horizontal">
      <div kuiResizablePanel [defaultSize]="50">One</div>
      <div kuiResizableHandle></div>
      <div kuiResizablePanel [defaultSize]="50">Two</div>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build a `ResizablePanelGroup`:

```text
ResizablePanelGroup
├── ResizablePanel
├── ResizableHandle
└── ResizablePanel
```

## Vertical

Use `orientation="vertical"` for vertical resizing.

<!-- ::preview item="resizable-vertical" height="320" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Handle

Use the `withHandle` prop on `ResizableHandle` to show a visible handle.

<!-- ::preview item="resizable-handle" height="320" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="resizable-rtl" height="320" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## API Reference

<!-- ::start:only react/base,react/aria,react/uisdk -->

See the [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Splitter](https://ark-ui.com/vue/docs/components/splitter#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Splitter](https://ark-ui.com/svelte/docs/components/splitter#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Splitter](https://ark-ui.com/solid/docs/components/splitter#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Splitter](https://reka-ui.com/docs/components/splitter#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [PaneForge](https://paneforge.com) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

See the [UI SDK Resizable](https://ui-sdk.dev/docs/vue/components/resizable) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

See the [UI SDK Resizable](https://ui-sdk.dev/docs/svelte/components/resizable) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

See the [UI SDK Resizable](https://ui-sdk.dev/docs/solid/components/resizable) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

See the [UI SDK Resizable](https://ui-sdk.dev/docs/angular/components/resizable) documentation.

<!-- ::end:only -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See Kirana Primitives' [Resizable](/docs/primitives/components/resizable) for the parts it is built on.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only angular/ng -->

Angular's is the registry's own, drawing `react-resizable-panels`' markup: the group's `orientation` and `layoutChange` (every panel's size, in percent), each panel's `defaultSize`, `minSize` and `maxSize`, and the handle's `withHandle`.

<!-- ::end:only -->
