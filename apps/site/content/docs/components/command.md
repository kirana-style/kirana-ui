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

## Your own search box

`CommandInput` draws the command's input in a group, with a search icon. For a head of your own,
such as a dialog's search box with a count or a scope beside it, put `CommandField` inside
`Command` in its place: the same input with nothing around it, in the command's input style. Turn
the menu's filtering off and draw the rows your own filter keeps.

A plain `<input>` in its place is not enough.

<!-- ::start:only react/kirana,react/aria,vue/kirana,vue/ark,vue/uisdk,svelte/kirana,svelte/ark,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/uisdk -->

On this base the arrow keys and Enter are heard by the command's own input part, not by the whole
command: a plain input takes what is typed and does nothing else.

<!-- ::end:only -->

<!-- ::start:only react/base,react/uisdk,vue/reka,svelte/bits,angular/ng -->

On this base the command hears the arrow keys from anything inside it, so a plain input moves the
highlight too, but it is not the command's input: a screen reader is not told which row is
highlighted, and on most other bases the keys do nothing at all.

<!-- ::end:only -->

`CommandField` is the command's own input part on every base, so the keys work from it and it
names the row highlighted.

<!-- ::preview item="command-custom-input" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Hold its text with `value` and `onValueChange`, and pass `shouldFilter={false}`:

```tsx
<Command shouldFilter={false}>
  <div sx={head}>
    <CommandField
      placeholder="Search the docs..."
      value={query}
      onValueChange={setQuery}
    />
    <span>{shown.length} found</span>
  </div>
  <CommandList>
    <CommandEmpty>No pages found.</CommandEmpty>
    {shown.map((page) => (
      <CommandItem
        key={page.value}
        value={page.value}
        onSelect={() => open(page)}
      >
        {page.title}
      </CommandItem>
    ))}
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Hold its text with `value` and `onValueChange`, and pass `shouldFilter={false}`:

```tsx
<Command shouldFilter={false}>
  <div sx={head}>
    <CommandField
      placeholder="Search the docs..."
      value={query}
      onValueChange={setQuery}
    />
    <span>{shown.length} found</span>
  </div>
  <CommandList
    renderEmptyState={() => <CommandEmpty>No pages found.</CommandEmpty>}
  >
    {shown.map((page) => (
      <CommandItem key={page.value} id={page.value} onAction={() => open(page)}>
        {page.title}
      </CommandItem>
    ))}
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Hear what is typed from its `input` event, and pass `:should-filter="false"`:

```vue
<template>
  <Command :should-filter="false">
    <div :sx="head">
      <CommandField
        placeholder="Search the docs..."
        @input="query = ($event.target as HTMLInputElement).value"
      />
      <span>{{ shown.length }} found</span>
    </div>
    <CommandList>
      <CommandEmpty>No pages found.</CommandEmpty>
      <CommandItem
        v-for="page in shown"
        :key="page.value"
        :value="page.value"
        @select="open(page)"
      >
        {{ page.title }}
      </CommandItem>
    </CommandList>
  </Command>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

Hear what is typed from its `oninput`, and pass `shouldFilter={false}`:

```svelte
<Command shouldFilter={false}>
  <div sx={head}>
    <CommandField
      placeholder="Search the docs..."
      oninput={(event) => (query = event.currentTarget.value)}
    />
    <span>{shown.length} found</span>
  </div>
  <CommandList>
    <CommandEmpty>No pages found.</CommandEmpty>
    {#each shown as page (page.value)}
      <CommandItem value={page.value} onSelect={() => open(page)}>
        {page.title}
      </CommandItem>
    {/each}
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

Hear what is typed from its `onInput`, and pass `shouldFilter={false}`:

```tsx
<Command shouldFilter={false}>
  <div sx={head}>
    <CommandField
      placeholder="Search the docs..."
      onInput={(event) => setQuery(event.currentTarget.value)}
    />
    <span>{shown().length} found</span>
  </div>
  <CommandList>
    <CommandEmpty>No pages found.</CommandEmpty>
    <For each={shown()}>
      {(page) => (
        <CommandItem value={page.value} onSelect={() => open(page)}>
          {page.title}
        </CommandItem>
      )}
    </For>
  </CommandList>
</Command>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Put `kuiCommandField` on an `<input>`, hear what is typed from its `(input)`, and pass
`[shouldFilter]="false"`:

```html
<div kuiCommand [shouldFilter]="false">
  <div [sx]="head">
    <input
      kuiCommandField
      placeholder="Search the docs..."
      (input)="search($event)"
    />
    <span>{{ shown().length }} found</span>
  </div>
  <div kuiCommandList>
    <div kuiCommandEmpty>No pages found.</div>
    @for (page of shown(); track page.value) {
    <div kuiCommandItem [value]="page.value" (select)="open(page)">
      {{ page.title }}
    </div>
    }
  </div>
</div>
```

<!-- ::end:only -->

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

### CommandField

The command's input alone, for a search box of your own inside `Command`: its own input part, with
no group or icon around it, in the command's input style.

<!-- ::start:only react/kirana,react/base,react/uisdk,react/aria -->

It takes every prop the base's input part takes, and these:

| Prop            | Type                       | Default | Description                               |
| --------------- | -------------------------- | ------- | ----------------------------------------- |
| `value`         | `string`                   | -       | What it says, when you hold its text.     |
| `onValueChange` | `(search: string) => void` | -       | Called with what is typed.                |
| `sx`            | `Sx`                       | -       | Styles merged with the input's own, last. |

<!-- ::end:only -->

<!-- ::start:only react/aria -->

React Aria's search field is around it, drawn as nothing of its own, which hands it the command's
keys and attributes. It is named by its placeholder, or by the labels' `command.search`, "Search".

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

It takes every attribute the base's input part takes and `:sx`, merged with the input's own, last.
Its `input` event tells you what is typed.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

It takes every attribute the base's input part takes and `sx` (or `class`), merged with the input's
own, last. Its `oninput` tells you what is typed.

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

It takes every prop the base's input part takes, `class` and `sx`, merged with the input's own,
last. Its `onInput` tells you what is typed.

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

`<input kuiCommandField>` takes `[sx]`, merged with the input's own, last. Its `(input)` tells you
what is typed.

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

The words Command writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part            | Prop          | Default                            | Labels key            |
| --------------- | ------------- | ---------------------------------- | --------------------- |
| `CommandDialog` | `title`       | `"Command Palette"`                | `command.title`       |
| `CommandDialog` | `description` | `"Search for a command to run..."` | `command.description` |
| `CommandList`   | `label`       | `"Suggestions"`                    | `command.list`        |

<!-- ::end:only -->

<!-- ::start:only react/aria -->

The words Command writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                           | Prop          | Default                            | Labels key            |
| ------------------------------ | ------------- | ---------------------------------- | --------------------- |
| `CommandDialog`                | `title`       | `"Command Palette"`                | `command.title`       |
| `CommandDialog`                | `description` | `"Search for a command to run..."` | `command.description` |
| `CommandInput`, `CommandField` | `placeholder` | `"Search"`                         | `command.search`      |

The search field is named by its placeholder, or by `command.search` without one. React Aria names the list itself, from its locale.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words Command writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part            | Prop          | Default                            | Labels key            |
| --------------- | ------------- | ---------------------------------- | --------------------- |
| `CommandDialog` | `title`       | `"Command Palette"`                | `command.title`       |
| `CommandDialog` | `description` | `"Search for a command to run..."` | `command.description` |
| `CommandList`   | `aria-label`  | `"Suggestions"`                    | `command.list`        |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words Command writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                 | Input         | Default                            | Labels key            |
| -------------------- | ------------- | ---------------------------------- | --------------------- |
| `kui-command-dialog` | `title`       | `"Command Palette"`                | `command.title`       |
| `kui-command-dialog` | `description` | `"Search for a command to run..."` | `command.description` |
| `kuiCommandList`     | `aria-label`  | `"Suggestions"`                    | `command.list`        |

<!-- ::end:only -->
