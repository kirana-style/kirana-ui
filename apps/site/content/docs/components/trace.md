---
title: Trace
description: The building block for reasoning, tool calls, sources and more.
section: components
new: true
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
keywords: [trace, chat, component, base, aria, ark, vue, svelte, solid, angular]
---

# Trace

<!-- ::preview item="trace-demo" height="560" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" runtimes="ai-sdk,tanstack-ai" -->

`Trace` is a list of lines. Each line has an icon, a title, and an optional description and status. A line can expand to show more detail, link to a page, or open a dialog or sheet.

Every line has the same shape, so reasoning, tool calls, sources and plans built from `Trace` look and behave the same.

Use `Trace` for the steps an agent takes, like calling a tool, running a subagent or editing a file. Use [Message](/docs/components/message) for its reply, and [Marker](/docs/components/marker) for notes and dividers between turns.

## Built with Trace

Every pattern below is a composition of `Trace` parts. See [AI Elements](/docs/ai-elements) for examples and code.

| Pattern                                                | Shows                                                            |
| ------------------------------------------------------ | ---------------------------------------------------------------- |
| [Chain of Thought](/docs/ai-elements/chain-of-thought) | A summary that expands into the steps behind it.                 |
| [Plan](/docs/ai-elements/plan)                         | The steps the agent plans to take, and how far it has got.       |
| [Queue](/docs/ai-elements/queue)                       | The agent's todo list, split into what is left and what is done. |
| [Reasoning](/docs/ai-elements/reasoning)               | The agent's thinking as it streams.                              |
| [Sources](/docs/ai-elements/sources)                   | The links the agent used for a reply.                            |
| [Stack Trace](/docs/ai-elements/stack-trace)           | A failed tool call and its stack frames.                         |
| [Subagent](/docs/ai-elements/subagent)                 | A subagent run, with its tool calls and result.                  |
| [Task](/docs/ai-elements/task)                         | The steps the agent takes, as it takes them.                     |
| [Terminal](/docs/ai-elements/terminal)                 | A command the agent runs, with its output as it streams.         |
| [Test Results](/docs/ai-elements/test-results)         | A test run by the agent, with its suites and failures.           |
| [Tool](/docs/ai-elements/tool)                         | A tool call the agent makes, from input to output.               |

## Installation

<!-- ::installation name="trace" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

Use a `TraceLine` for a single step:

```tsx
import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Trace>
  <TraceLine>
    <TraceIcon>
      <SearchIcon />
    </TraceIcon>
    <TraceTitle>Searched for minimumReleaseAge</TraceTitle>
  </TraceLine>
</Trace>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Trace>
    <TraceLine>
      <TraceIcon>
        <SearchIcon />
      </TraceIcon>
      <TraceTitle>Searched for minimumReleaseAge</TraceTitle>
    </TraceLine>
  </Trace>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Trace>
  <TraceLine>
    <TraceIcon>
      <SearchIcon />
    </TraceIcon>
    <TraceTitle>Searched for minimumReleaseAge</TraceTitle>
  </TraceLine>
</Trace>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Trace>
  <TraceLine>
    <TraceIcon>
      <SearchIcon />
    </TraceIcon>
    <TraceTitle>Searched for minimumReleaseAge</TraceTitle>
  </TraceLine>
</Trace>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import { LucideAngularModule, SearchIcon } from "lucide-angular"
import { Trace, TraceIcon, TraceLine, TraceTitle } from "@/components/ui/trace"

@Component({
  selector: "app-example",
  imports: [LucideAngularModule, Trace, TraceIcon, TraceLine, TraceTitle],
  template: `
    <div kuiTrace>
      <span kuiTraceLine>
        <span kuiTraceIcon>
          <lucide-icon [img]="SearchIcon"></lucide-icon>
        </span>
        <span kuiTraceTitle>Searched for minimumReleaseAge</span>
      </span>
    </div>
  `,
})
export class Example {
  protected readonly SearchIcon = SearchIcon
}
```

<!-- ::end:only -->

Wrap the line in a `TraceCollapsible` to show more detail when it expands:

```tsx
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Trace>
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Ran node --version</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>v24.18.0</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Trace>
    <TraceCollapsible>
      <TraceCollapsibleTrigger>
        <TraceLine>
          <TraceIcon>
            <TerminalIcon />
          </TraceIcon>
          <TraceTitle>Ran node --version</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>v24.18.0</TraceCollapsibleContent>
    </TraceCollapsible>
  </Trace>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<Trace>
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Ran node --version</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>v24.18.0</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Trace>
  <TraceCollapsible>
    <TraceCollapsibleTrigger>
      <TraceLine>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>Ran node --version</TraceTitle>
      </TraceLine>
    </TraceCollapsibleTrigger>
    <TraceCollapsibleContent>v24.18.0</TraceCollapsibleContent>
  </TraceCollapsible>
</Trace>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```html
<div kuiTrace>
  <div kuiTraceCollapsible>
    <button kuiTraceCollapsibleTrigger>
      <span kuiTraceLine>
        <span kuiTraceIcon>
          <lucide-icon [img]="TerminalIcon" />
        </span>
        <span kuiTraceTitle>Ran node --version</span>
      </span>
    </button>
    <div kuiTraceCollapsibleContent>v24.18.0</div>
  </div>
</div>
```

<!-- ::end:only -->

## Composition

Use the following composition to build a trace line:

```text
Trace
└── TraceLine
    ├── TraceIcon
    ├── TraceTitle
    ├── TraceDescription
    └── TraceIcon
```

Wrap the line in a `TraceCollapsible` to show more detail when it expands:

```text
Trace
└── TraceCollapsible
    ├── TraceCollapsibleTrigger
    │   └── TraceLine
    └── TraceCollapsibleContent
```

`TraceLine` is always the line. To make a line do something, wrap it in that thing's trigger.

## Features

- One row for reasoning, tool calls, sources, plans and tasks
- Rows that expand, link out, or open a dialog, sheet, drawer or popover
- `running`, `error` and `pending` states, with a shimmer while running
- Nested rows, so a summary expands into steps and a step into its output
- Works with the AI SDK's reasoning, tool and source parts, and TanStack AI's thinking and tool call parts
- Keyboard and screen reader support from the trigger that wraps each row
- Customizable styling through the `sx` prop on every part

## Trace Line

Use a `TraceLine` on its own for a step with no detail to show. It reads as plain text.

<!-- ::preview item="trace-static" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Status

Set `status` on `TraceLine` when a step is running, has failed or hasn't started yet.

<!-- ::preview item="trace-status" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

| Status      | Use for                                                                       |
| ----------- | ----------------------------------------------------------------------------- |
| none        | Work that is done: "Ran pnpm install".                                        |
| `"error"`   | Work that failed. Say so in the title: "Failed to run pnpm lint".             |
| `"running"` | Work in progress. Write the title in the present tense: "Running pnpm build". |
| `"pending"` | Work that has not started, such as a plan step: "Run pnpm test".              |

## Description

Put secondary text such as a diff stat, a duration or a count in a `TraceDescription` after the `TraceTitle`. It does not truncate.

<!-- ::preview item="trace-description" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Collapsible

Wrap the line in a `TraceCollapsible` to show more detail when it expands. Put the `TraceLine` inside `TraceCollapsibleTrigger` and the detail in `TraceCollapsibleContent`.

<!-- ::preview item="trace-collapsible" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Open State

<!-- ::start:only react/kirana,react/base,react/uisdk -->

Rows start closed. Use `defaultOpen` on `TraceCollapsible` to start open, or `open` with `onOpenChange` to control a row.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

Rows start closed. Use `defaultExpanded` on `TraceCollapsible` to start open, or `isExpanded` with `onExpandedChange` to control a row.

<!-- ::end:only -->

<!-- ::preview item="trace-open" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

To open a row while it streams and let the reader's click win, pass `open ?? running`.

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
const [open, setOpen] = React.useState<boolean>()

<TraceCollapsible
  open={open ?? running}
  onOpenChange={setOpen}
>
  <TraceCollapsibleTrigger>
    <TraceLine status={running ? "running" : undefined}>…</TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>{text}</TraceCollapsibleContent>
</TraceCollapsible>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
const [open, setOpen] = React.useState<boolean>()

<TraceCollapsible
  isExpanded={open ?? running}
  onExpandedChange={setOpen}
>
  <TraceCollapsibleTrigger>
    <TraceLine status={running ? "running" : undefined}>…</TraceLine>
  </TraceCollapsibleTrigger>
  <TraceCollapsibleContent>{text}</TraceCollapsibleContent>
</TraceCollapsible>
```

<!-- ::end:only -->

## Link

Wrap the `TraceLine` in an anchor. For a new tab, use an arrow-up-right icon and sr-only "(opens in a new tab)".

<!-- ::preview item="trace-link" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

```tsx
<a href="https://docs.astro.build" target="_blank" rel="noreferrer">
  <TraceLine>
    <TraceTitle>
      Install Astro
      <span> (opens in a new tab)</span>
    </TraceTitle>
    <TraceIcon>
      <ArrowUpRightIcon />
    </TraceIcon>
  </TraceLine>
</a>
```

## Dialog

Wrap the `TraceLine` in the dialog's trigger. The dialog owns its open state, Escape and focus return.

<!-- ::preview item="trace-dialog" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
<Dialog>
  <DialogTrigger>
    <TraceLine>
      <TraceTitle>Searched the web for cache keys</TraceTitle>
      <TraceIcon>
        <ChevronRightIcon />
      </TraceIcon>
    </TraceLine>
  </DialogTrigger>
  <DialogContent>…</DialogContent>
</Dialog>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
<DialogTrigger>
  <Button>
    <TraceLine>
      <TraceTitle>Searched the web for cache keys</TraceTitle>
      <TraceIcon>
        <ChevronRightIcon />
      </TraceIcon>
    </TraceLine>
  </Button>
  <Dialog>…</Dialog>
</DialogTrigger>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

**Note:** `Button` is React Aria's `Button`. `DialogTrigger` needs a pressable child, and a plain `button` or a `TraceLine` is not one. React Aria's `Button` is a client component, so the file needs `"use client"`.

<!-- ::end:only -->

## Sheet

<!-- ::start:only react/kirana,react/base,react/uisdk -->

The same shape as the dialog. Drawer and Popover work the same way.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

The same shape as the dialog. Popover works the same way. Drawer is a Base UI drawer, so its trigger wraps the line directly: `<Drawer><DrawerTrigger><TraceLine>…</TraceLine></DrawerTrigger><DrawerContent>…</DrawerContent></Drawer>`.

<!-- ::end:only -->

<!-- ::preview item="trace-sheet" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Group

Put rows that sit next to each other in a `Trace`. It also styles any trigger or link that wraps a `TraceLine`.

<!-- ::preview item="trace-group" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Sources

A collapsible row whose detail is a `Trace` of link rows.

<!-- ::preview item="trace-sources" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

See [Sources](/docs/ai-elements/sources) for more examples.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See [Sources](/docs/ai-elements/sources) for more examples.

<!-- ::end:only -->

## Chain of Thought

A chain of thought is a collapsible row with step rows inside. Set the parent's status and title from its children.

<!-- ::preview item="trace-steps" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

See [Chain of Thought](/docs/ai-elements/chain-of-thought) and [Task](/docs/ai-elements/task) for more examples.

<!-- ::end:only -->

<!-- ::start:only react/aria -->

See [Chain of Thought](/docs/ai-elements/chain-of-thought) and [Task](/docs/ai-elements/task) for more examples.

<!-- ::end:only -->

## Commit

A commit is a collapsible row with a line for each changed file. Say what changed in the title, Added, Edited or Deleted, and put the line counts in the description. Each file opens its diff in a [Sheet](#sheet).

<!-- ::preview item="trace-commit" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Whole Turn

Three levels: the turn, a summary, and the rows. Text between steps sits between two `Trace` lists.

<!-- ::preview item="trace-turn" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Reasoning

Render a reasoning part: the AI SDK's `reasoning`, or TanStack AI's `thinking`. The row is a `TraceLine` until the first text arrives. See [Open State](#open-state).

<!-- ::preview item="trace-thinking" height="360" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" runtimes="ai-sdk,tanstack-ai" -->

See [Reasoning](/docs/ai-elements/reasoning) for more examples.

## Tool

Render tool parts: the AI SDK's `tool-<name>`, or TanStack AI's `tool-call`. Map the part as in [Tool](/docs/ai-elements/tool#states).

<!-- ::preview item="trace-tool-calls" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" runtimes="ai-sdk,tanstack-ai" -->

See [Tool](/docs/ai-elements/tool) for more examples.

## Accessibility

`Trace` adds no roles of its own. Each line gets its semantics from the element that wraps it.

- A `TraceLine` on its own is a `span`. It is read as text and is not a tab stop.
- Wrap it in a `TraceCollapsibleTrigger` and it becomes a button with `aria-expanded`. Wrap it in a link, or in the trigger for a dialog or sheet, and it takes the keyboard and focus behavior of that element.
- `TraceIcon` is hidden from assistive tech, so `TraceTitle` is the accessible name. Write it as a sentence that says what happened, like "Edited trace.tsx", not just "trace.tsx".
- When a link opens a new tab, add "(opens in a new tab)" to the title with `sr-only`.
- Status is shown with color and motion, so put it in the title too. Write "Running pnpm build" while it runs and "Failed to run pnpm build" when it errors.
- The shimmer on a running title stops when the reader prefers reduced motion. The title still says what is happening.
- Inside a [Message Scroller](/docs/components/message-scroller), each line is announced once when it is added.
- `TraceCollapsibleContent` mutes its text. If you put a block with a muted background inside it, give the block `text-foreground` so it keeps its contrast. `CodeBlock` sets its own text color.

## API Reference

### Trace

A list of rows. It also styles any trigger or link that wraps a `TraceLine`.

| Prop | Type | Default | Description                        |
| ---- | ---- | ------- | ---------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the list's own. |

### TraceLine

One line: an icon and a title. It is a span, so it is not a button or a tab stop. Wrap it in a trigger or a link to make it do something.

| Prop     | Type                                | Default | Description                             |
| -------- | ----------------------------------- | ------- | --------------------------------------- |
| `status` | `"running" \| "error" \| "pending"` | -       | The state of the work the line reports. |
| `sx`     | `Sx`                                | -       | Styles merged with the line's own.      |

### TraceIcon

A decorative icon slot, hidden from assistive tech. Before the title it names the action; after it, it is the indicator.

| Prop | Type | Default | Description                             |
| ---- | ---- | ------- | --------------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the icon slot's own. |

### TraceTitle

One sentence on one line. It truncates and shimmers while the line is running.

| Prop | Type | Default | Description                         |
| ---- | ---- | ------- | ----------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the title's own. |

### TraceDescription

Secondary text after the title, such as a count or a duration. It does not truncate.

| Prop | Type | Default | Description                               |
| ---- | ---- | ------- | ----------------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the description's own. |

### TraceCollapsible

A row that expands. It accepts the props of [`Collapsible`](/docs/components/collapsible).

<!-- ::start:only react/kirana,react/base,react/uisdk -->

| Prop           | Type                      | Default | Description                                             |
| -------------- | ------------------------- | ------- | ------------------------------------------------------- |
| `open`         | `boolean`                 | -       | The controlled open state. Pass it with `onOpenChange`. |
| `defaultOpen`  | `boolean`                 | `false` | Whether the row starts open.                            |
| `onOpenChange` | `(open: boolean) => void` | -       | Called when the open state changes.                     |
| `sx`           | `Sx`                      | -       | Styles merged with the row's own.                       |

<!-- ::end:only -->

<!-- ::start:only react/aria -->

| Prop               | Type                            | Default | Description                                                 |
| ------------------ | ------------------------------- | ------- | ----------------------------------------------------------- |
| `isExpanded`       | `boolean`                       | -       | The controlled open state. Pass it with `onExpandedChange`. |
| `defaultExpanded`  | `boolean`                       | `false` | Whether the row starts open.                                |
| `onExpandedChange` | `(isExpanded: boolean) => void` | -       | Called when the open state changes.                         |
| `sx`               | `Sx`                            | -       | Styles merged with the row's own.                           |

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

| Prop          | Type      | Default | Description                                                |
| ------------- | --------- | ------- | ---------------------------------------------------------- |
| `open`        | `boolean` | -       | Whether the row is open, when you hold it: `v-model:open`. |
| `defaultOpen` | `boolean` | `false` | Whether the row starts open.                               |
| `sx`          | `Sx`      | -       | Styles merged with the row's own.                          |

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

| Prop           | Type                                   | Default | Description                                             |
| -------------- | -------------------------------------- | ------- | ------------------------------------------------------- |
| `open`         | `boolean`                              | -       | The controlled open state. Pass it with `onOpenChange`. |
| `defaultOpen`  | `boolean`                              | `false` | Whether the row starts open.                            |
| `onOpenChange` | `(details: { open: boolean }) => void` | -       | Called when the open state changes.                     |
| `sx`           | `Sx`                                   | -       | Styles merged with the row's own.                       |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

| Prop          | Type      | Default | Description                                            |
| ------------- | --------- | ------- | ------------------------------------------------------ |
| `open`        | `boolean` | -       | Whether the row is open, when you hold it: `[(open)]`. |
| `defaultOpen` | `boolean` | `false` | Whether the row starts open.                           |
| `disabled`    | `boolean` | `false` | Whether the row can be opened and closed.              |
| `sx`          | `Sx`      | -       | Styles merged with the row's own.                      |

<!-- ::end:only -->

### TraceCollapsibleTrigger

The button that opens and closes the row. Put a `TraceLine` inside it. It adds a chevron after the line.

| Prop | Type | Default | Description                           |
| ---- | ---- | ------- | ------------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the trigger's own. |

### TraceCollapsibleContent

The detail of a row that expands.

<!-- ::start:only react/kirana,react/base,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

| Prop          | Type      | Default | Description                                                                 |
| ------------- | --------- | ------- | --------------------------------------------------------------------------- |
| `keepMounted` | `boolean` | `false` | Keep the detail mounted while closed, so nested rows keep their open state. |
| `sx`          | `Sx`      | -       | Styles merged with the content's own.                                       |

<!-- ::end:only -->

<!-- ::start:only react/aria -->

| Prop | Type | Default | Description                           |
| ---- | ---- | ------- | ------------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the content's own. |

<!-- ::end:only -->

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only angular/ng -->

Angular's parts sit on the elements they draw (`<div kuiTrace>`, `<span kuiTraceLine>`, `<button kuiTraceCollapsibleTrigger>`). `TraceCollapsible` is ng-primitives' collapsible, with Base UI's API: `[(open)]` or `defaultOpen`, and `disabled`; its content leaves the page while closed, as Base UI's panel, or stays in it hidden with `keepMounted`.

<!-- ::end:only -->
