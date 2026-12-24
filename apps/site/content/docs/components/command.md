---
title: Command
description: Command menu for search and quick actions.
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
    command,
    palette,
    search,
    cmdk,
    component,
    base,
    aria,
    ark,
    vue,
    svelte,
    solid,
  ]
---

# Command

<!-- ::preview item="command-demo" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## About

<!-- ::start:only react/kirana -->

The `<Command />` component is built on Kirana Primitives' [Command](/docs/primitives/components/command), and takes cmdk's props: `shouldFilter`, `filter`, an item's `value`, `keywords` and `onSelect`. `highlightedValue` holds the highlighted item, and `alwaysRender` keeps an item or a group whatever is typed.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

The command is built on Kirana Primitives' [Command](/docs/primitives/components/command).

<!-- ::end:only -->

<!-- ::start:only react/base,react/uisdk -->

The `<Command />` component uses the [`cmdk`](https://github.com/dip/cmdk) component by [Dip](https://www.dip.org/).

<!-- ::end:only -->

<!-- ::start:only react/aria -->

The `<Command />` component is built on React Aria's [Autocomplete](https://react-aria.adobe.com/Autocomplete) and [Menu](https://react-aria.adobe.com/Menu).

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

The command is built on Ark UI's [Listbox](https://ark-ui.com/vue/docs/components/listbox). What is typed filters the items by their value and keywords, as [`cmdk`](https://github.com/dip/cmdk) does, without its fuzzy score.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

The command is built on Ark UI's [Listbox](https://ark-ui.com/svelte/docs/components/listbox). What is typed filters the items by their value and keywords, as [`cmdk`](https://github.com/dip/cmdk) does, without its fuzzy score.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

The command is built on Ark UI's [Listbox](https://ark-ui.com/solid/docs/components/listbox). What is typed filters the items by their value and keywords, as [`cmdk`](https://github.com/dip/cmdk) does, without its fuzzy score.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

The command is built on Reka UI's [Listbox](https://reka-ui.com/docs/components/listbox). What is typed filters the items by their value and keywords, as [`cmdk`](https://github.com/dip/cmdk) does, without its fuzzy score.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

The command is built on Bits UI's [Command](https://bits-ui.com/docs/components/command).

<!-- ::end:only -->

<!-- ::start:only vue/uisdk -->

The command is built on UI SDK's [Command](https://ui-sdk.dev/docs/vue/components/command).

<!-- ::end:only -->

<!-- ::start:only svelte/uisdk -->

The command is built on UI SDK's [Command](https://ui-sdk.dev/docs/svelte/components/command).

<!-- ::end:only -->

<!-- ::start:only solid/uisdk -->

The command is built on UI SDK's [Command](https://ui-sdk.dev/docs/solid/components/command).

<!-- ::end:only -->

<!-- ::start:only angular/uisdk -->

The command is built on UI SDK's [Command](https://ui-sdk.dev/docs/angular/components/command).

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

The command is the registry's own on Angular. What is typed filters the items by their value and keywords, as [`cmdk`](https://github.com/dip/cmdk) does, without its fuzzy score.

<!-- ::end:only -->

## Installation

<!-- ::installation name="command" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import { css } from "@kirana-style/core"

import { radius, theme } from "@/lib/kirana/tokens"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"

const framed = css({
  maxWidth: "24rem",
  borderRadius: radius.lg,
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: theme.border,
})
```

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
<Command sx={framed}>
  <CommandInput placeholder="Type a command or search..." />
  <CommandList>
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Search Emoji</CommandItem>
      <CommandItem>Calculator</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Settings">
      <CommandItem>Profile</CommandItem>
      <CommandItem>Billing</CommandItem>
      <CommandItem>Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
<Command sx={framed}>
  <CommandInput placeholder="Type a command or search..." />
  <CommandList
    renderEmptyState={() => <CommandEmpty>No results found.</CommandEmpty>}
  >
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Search Emoji</CommandItem>
      <CommandItem>Calculator</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Settings">
      <CommandItem>Profile</CommandItem>
      <CommandItem>Billing</CommandItem>
      <CommandItem>Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Command>
    <CommandInput placeholder="Type a command or search..." />
    <CommandList>
      <CommandEmpty>No results found.</CommandEmpty>
      <CommandGroup heading="Suggestions">
        <CommandItem>Calendar</CommandItem>
        <CommandItem>Search Emoji</CommandItem>
        <CommandItem>Calculator</CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Settings">
        <CommandItem>Profile</CommandItem>
        <CommandItem>Billing</CommandItem>
        <CommandItem>Settings</CommandItem>
      </CommandGroup>
    </CommandList>
  </Command>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Command>
  <CommandInput placeholder="Type a command or search..." />
  <CommandList>
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Search Emoji</CommandItem>
      <CommandItem>Calculator</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Settings">
      <CommandItem>Profile</CommandItem>
      <CommandItem>Billing</CommandItem>
      <CommandItem>Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Command>
  <CommandInput placeholder="Type a command or search..." />
  <CommandList>
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Search Emoji</CommandItem>
      <CommandItem>Calculator</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Settings">
      <CommandItem>Profile</CommandItem>
      <CommandItem>Billing</CommandItem>
      <CommandItem>Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"

@Component({
  selector: "app-example",
  imports: [
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
  ],
  template: `
    <div kuiCommand>
      <div kuiCommandInput placeholder="Type a command or search..."></div>
      <div kuiCommandList>
        <div kuiCommandEmpty>No results found.</div>
        <div kuiCommandGroup heading="Suggestions">
          <div kuiCommandItem>Calendar</div>
          <div kuiCommandItem>Search Emoji</div>
          <div kuiCommandItem>Calculator</div>
        </div>
        <div kuiCommandSeparator></div>
        <div kuiCommandGroup heading="Settings">
          <div kuiCommandItem>Profile</div>
          <div kuiCommandItem>Billing</div>
          <div kuiCommandItem>Settings</div>
        </div>
      </div>
    </div>
  `,
})
export class Example {}
```

<!-- ::end:only -->

## Composition

Use the following composition to build a `Command`:

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

```text
Command
├── CommandInput
└── CommandList
    ├── CommandEmpty
    ├── CommandGroup
    │   ├── CommandItem
    │   └── CommandItem
    ├── CommandSeparator
    └── CommandGroup
        ├── CommandItem
        └── CommandItem
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```text
Command
├── CommandInput
└── CommandList
    ├── CommandGroup
    │   ├── CommandItem
    │   └── CommandItem
    ├── CommandSeparator
    └── CommandGroup
        ├── CommandItem
        └── CommandItem
```

<!-- ::end:only -->

## Basic

A simple command menu in a dialog.

<!-- ::preview item="command-basic" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Shortcuts

<!-- ::preview item="command-shortcuts" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Groups

A command menu with groups, icons and separators.

<!-- ::preview item="command-groups" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Scrollable

Scrollable command menu with multiple items.

<!-- ::preview item="command-scrollable" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

## Virtualized

For thousands of commands, draw only the ones in view with a virtualizer such as
[TanStack Virtual](https://tanstack.com/virtual). Give the root `virtualized`: how many commands
there are, each one's label, the place of a value, and how to bring a command into view. Each
`CommandItem` takes its `index` among them all, so the arrows move through every command and ask for
the next one to be drawn. The menu then filters nothing: you filter the commands yourself from
`onInputValueChange` and draw only the ones in view inside `CommandList`, as the demo does, and
`onSelect` on the root tells which one was chosen.

<!-- ::preview item="command-virtualized" height="420" combinations="react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana" -->

<!-- ::end:only -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl).

<!-- ::preview item="command-rtl" height="392" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## Filtering

An item is filtered by its `value` when it has one, and by its text when it has none, as cmdk
does. An item with `value="settings-01"` and the text "Settings" is not found by typing
"settings". Give an item a `value` a reader would type, leave `value` out, or add `keywords`.
For a ranking of your own, pass `shouldFilter={false}` to `Command` and draw the rows you want.

## API Reference

<!-- ::start:only react/kirana,vue/kirana,svelte/kirana,solid/kirana,angular/kirana -->

See Kirana Primitives' [Command](/docs/primitives/components/command) for the parts it is built on.

<!-- ::end:only -->

<!-- ::start:only react/base,react/uisdk -->

See the [cmdk](https://github.com/dip/cmdk) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See the [React Aria](https://react-aria.adobe.com/Autocomplete) documentation for more information.

<!-- ::end:only -->

<!-- ::start:only vue/ark -->

See the [Ark UI Listbox](https://ark-ui.com/vue/docs/components/listbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only vue/reka -->

See the [Reka UI Listbox](https://reka-ui.com/docs/components/listbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/ark -->

See the [Ark UI Listbox](https://ark-ui.com/svelte/docs/components/listbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only svelte/bits -->

See the [Bits UI Command](https://bits-ui.com/docs/components/command#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only solid/ark -->

See the [Ark UI Listbox](https://ark-ui.com/solid/docs/components/listbox#api-reference) documentation.

<!-- ::end:only -->

<!-- ::start:only angular/ng -->

Angular's is the registry's own, as cmdk's: `<div kuiCommand>` holding `<div kuiCommandInput placeholder="…">` and `<div kuiCommandList>`, each item `<div kuiCommandItem (select)="…">` matched by its `value` (its text when not given) and `keywords`. `shouldFilter` false leaves the filtering to you. `<kui-command-dialog [(open)]>` holds the command's state itself, so its input and list go straight inside it.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.
