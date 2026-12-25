---
title: Code Block
description: Displays code, terminal output and diffs with an optional header, line numbers and a copy button.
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
keywords:
  [code-block, chat, component, base, aria, ark, vue, svelte, solid, angular]
---

# Code Block

`CodeBlock` displays code, terminal output, logs and diffs. It has a header with a title and actions, line numbers, wrapping, diff and highlighted lines, and a small size for tool output in a [Trace](/docs/components/trace).

<!-- ::preview item="code-block-demo" height="440" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Installation

<!-- ::installation name="code-block" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Usage

```tsx
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
```

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<CodeBlock>
  <CodeBlockHeader>
    <CodeBlockTitle>Terminal</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={output} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent>{output}</CodeBlockContent>
</CodeBlock>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <CodeBlock>
    <CodeBlockHeader>
      <CodeBlockTitle>Terminal</CodeBlockTitle>
      <CodeBlockActions>
        <CodeBlockCopyButton :value="output" />
      </CodeBlockActions>
    </CodeBlockHeader>
    <CodeBlockContent>{{ output }}</CodeBlockContent>
  </CodeBlock>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte
<CodeBlock>
  <CodeBlockHeader>
    <CodeBlockTitle>Terminal</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={output} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent>
    {output}
  </CodeBlockContent>
</CodeBlock>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx
<CodeBlock>
  <CodeBlockHeader>
    <CodeBlockTitle>Terminal</CodeBlockTitle>
    <CodeBlockActions>
      <CodeBlockCopyButton value={output} />
    </CodeBlockActions>
  </CodeBlockHeader>
  <CodeBlockContent>{output}</CodeBlockContent>
</CodeBlock>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
import { Component } from "@angular/core"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from "@/components/ui/code-block"

@Component({
  selector: "app-example",
  imports: [
    CodeBlock,
    CodeBlockActions,
    CodeBlockContent,
    CodeBlockCopyButton,
    CodeBlockHeader,
    CodeBlockTitle,
  ],
  template: `
    <div kuiCodeBlock>
      <div kuiCodeBlockHeader>
        <div kuiCodeBlockTitle>Terminal</div>
        <div kuiCodeBlockActions>
          <button kuiCodeBlockCopyButton [value]="output"></button>
        </div>
      </div>
      <pre kuiCodeBlockContent>{{ output }}</pre>
    </div>
  `,
})
export class Example {
  protected readonly output = "$ pnpm test"
}
```

<!-- ::end:only -->

## Composition

```text
CodeBlock
├── CodeBlockHeader
│   ├── CodeBlockTitle
│   └── CodeBlockActions
│       └── CodeBlockCopyButton
├── CodeBlockActions (floating, when there is no header)
├── CodeBlockContent
│   └── CodeBlockLine
└── CodeBlockFooter
```

`CodeBlockContent` takes a string or a list of `CodeBlockLine`. Use lines when you need line variants or highlighted tokens.

## Features

- **It streams cheaply.** A string child renders as one text node.
- **It copies cleanly.** Line numbers and diff markers are left out of a selection, and blank lines survive the copy.
- **It reads left to right.** The content is always `dir="ltr"`. The header follows the page direction.
- **It fits where code shows up.** Use it in a message, a Markdown fence, a Trace line, Tabs, a Dialog or a `typeset` container.
- **It scrolls by keyboard.** The content is focusable, and floating actions show on focus as well as on hover.

## Basic

Pass a string to `CodeBlockContent`. It renders as one text node, so it stays cheap while output streams.

<!-- ::preview item="code-block-basic" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Header

`CodeBlockHeader` holds a `CodeBlockTitle` and `CodeBlockActions`. `CodeBlockCopyButton` copies its `value`.

<!-- ::preview item="code-block-header" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

A long title truncates. To link the title to a file, wrap `CodeBlockTitle` in an anchor.

```tsx
<CodeBlockHeader>
  <a href="#route">
    <CodeBlockTitle>app/api/chat/route.ts</CodeBlockTitle>
  </a>
</CodeBlockHeader>
```

## Actions

`CodeBlockActions` holds any number of buttons. For a wrap toggle, keep the state yourself and pass it to `wrap`.

<!-- ::preview item="code-block-actions" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx
const [wrap, setWrap] = React.useState(false)

<CodeBlockActions>
  <Button
    variant="ghost"
    size="icon-xs"
    aria-label="Wrap lines"
    aria-pressed={wrap}
    onClick={() => setWrap(!wrap)}
  >
    <WrapTextIcon />
  </Button>
  <CodeBlockCopyButton value={output} />
</CodeBlockActions>
<CodeBlockContent wrap={wrap}>{output}</CodeBlockContent>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx
const [wrap, setWrap] = React.useState(false)

<CodeBlockActions>
  <Button
    variant="ghost"
    size="icon-xs"
    aria-label="Wrap lines"
    aria-pressed={wrap}
    onPress={() => setWrap(!wrap)}
  >
    <WrapTextIcon />
  </Button>
  <CodeBlockCopyButton value={output} />
</CodeBlockActions>
<CodeBlockContent wrap={wrap}>{output}</CodeBlockContent>
```

<!-- ::end:only -->

## Floating Actions

Without a header, put `CodeBlockActions` directly inside `CodeBlock`. The actions float at the top end and stay hidden until the block is hovered or focused. They always show on touch screens.

<!-- ::preview item="code-block-floating-actions" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Line Numbers

Add `lineNumbers` to `CodeBlockContent`. A string child is split into lines, and the numbers are not copied with a selection.

<!-- ::preview item="code-block-line-numbers" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Start Line

Set `startLine` to number lines from a given line, for a snippet from the middle of a file. The gutter grows to fit the widest number.

<!-- ::preview item="code-block-start-line" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Wrap

Long lines scroll by default. Add `wrap` to wrap them, which suits tool output and error messages. To let the reader toggle it, see [Actions](#actions).

<!-- ::preview item="code-block-wrap" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Highlighted Lines

Render each line as a `CodeBlockLine` and set `variant="highlighted"` on the lines to call out.

<!-- ::preview item="code-block-highlighted-lines" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Diff

Set `variant="added"` or `variant="removed"` on a `CodeBlockLine`. Each one adds a `+` or `−` marker.

<!-- ::preview item="code-block-diff" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Height

Cap the height with a `maxHeight` in `CodeBlockContent`'s `sx`. The content scrolls inside the block.

<!-- ::preview item="code-block-height" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

`CodeBlockContent` fades its edges with the [scroll fade](/docs/utils/scroll-fade) as it scrolls: left and right by default, top and bottom when it wraps. Add `scrollFade` to the `sx` of a capped block that does not wrap.

## Show More

`CodeBlockFooter` is a slot below the content. For Show More, cap the content while it is collapsed and put a ghost `xs` `Button` in the footer.

<!-- ::preview item="code-block-show-more" height="420" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/uisdk -->

```tsx showLineNumbers
const styles = {
  collapsed: css({
    maxHeight: { "*": null, base: space[64] },
    overflowY: { "*": null, base: "hidden" },
  }),
  footer: css({ justifyContent: { "*": null, base: "center" } }),
}

const [expanded, setExpanded] = React.useState(false)
const id = React.useId()

<CodeBlockContent
  id={id}
  sx={expanded ? undefined : [scrollFade, styles.collapsed]}
>
  {code}
</CodeBlockContent>
<CodeBlockFooter sx={styles.footer}>
  <Button
    variant="ghost"
    size="xs"
    aria-expanded={expanded}
    aria-controls={id}
    onClick={() => setExpanded(!expanded)}
  >
    {expanded ? "Show less" : "Show more"}
  </Button>
</CodeBlockFooter>
```

<!-- ::end:only -->

<!-- ::start:only react/aria -->

```tsx showLineNumbers
const styles = {
  collapsed: css({
    maxHeight: { "*": null, base: space[64] },
    overflowY: { "*": null, base: "hidden" },
  }),
  footer: css({ justifyContent: { "*": null, base: "center" } }),
}

const [expanded, setExpanded] = React.useState(false)
const id = React.useId()

<CodeBlockContent
  id={id}
  sx={expanded ? undefined : [scrollFade, styles.collapsed]}
>
  {code}
</CodeBlockContent>
<CodeBlockFooter sx={styles.footer}>
  <Button
    variant="ghost"
    size="xs"
    aria-expanded={expanded}
    aria-controls={id}
    onPress={() => setExpanded(!expanded)}
  >
    {expanded ? "Show less" : "Show more"}
  </Button>
</CodeBlockFooter>
```

<!-- ::end:only -->

### Max Height

To keep a long block from taking over the page, raise the cap instead of removing it. The expanded content scrolls, and the edges fade as you scroll.

<!-- ::preview item="code-block-show-more-scroll" height="560" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Size

Use `size="sm"` for tool and [Trace](#trace) output. It has tighter padding and `text-xs` text.

<!-- ::preview item="code-block-size" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Destructive

Use `variant="destructive"` for errors and failed output.

<!-- ::preview item="code-block-destructive" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Trace

Put a `CodeBlock` with `size="sm"` in `TraceCollapsibleContent` for tool and terminal output. Add `wrap` and a `maxHeight` in `sx` to `CodeBlockContent` so long output wraps and scrolls inside the trace. The block sets its own text color, so `TraceCollapsibleContent` does not mute it.

<!-- ::preview item="code-block-trace" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Tabs

Show several files with [Tabs](/docs/components/tabs), one `CodeBlock` in each `TabsContent`.

<!-- ::preview item="code-block-tabs" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Message

Put a `CodeBlock` between paragraphs inside a [Message](/docs/components/message).

<!-- ::preview item="code-block-chat" height="540" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## Typeset

A `CodeBlock` inside a [`typeset`](/docs/design-system/typeset) container keeps its own styles and gets the same space above as a paragraph.

<!-- ::preview item="code-block-typeset" height="520" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

## RTL

To set the direction, see [Right to left](/docs/design-system/rtl). Code always reads left to right. The header follows the page direction.

<!-- ::preview item="code-block-rtl" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" direction="rtl" -->

## Syntax Highlighting

`useHighlightedCode` highlights with [TanStack Highlight](https://tanstack.com/highlight) (MIT), in place of shadcn/ui's Shiki, and returns the code's lines, each for a `CodeBlockLine`. Add it beside the code block:

<!-- ::installation name="use-highlighted-code" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng" -->

<!-- ::preview item="code-block-highlighting" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx showLineNumbers
const lines = useHighlightedCode(code, "json")

<CodeBlock>
  <CodeBlockContent>
    {lines.map((line, index) => (
      <CodeBlockLine key={index}>{line}</CodeBlockLine>
    ))}
  </CodeBlockContent>
</CodeBlock>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue showLineNumbers
<script setup lang="ts">
import { HighlightedLine, useHighlightedCode } from "@/lib/use-highlighted-code"

const lines = useHighlightedCode(code, "json")
</script>

<template>
  <CodeBlock>
    <CodeBlockContent>
      <CodeBlockLine v-for="(line, index) in lines" :key="index">
        <HighlightedLine :tokens="line" />
      </CodeBlockLine>
    </CodeBlockContent>
  </CodeBlock>
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```svelte showLineNumbers
<script lang="ts">
  import {
    HighlightedLine,
    useHighlightedCode,
  } from "@/lib/use-highlighted-code"

  const lines = $derived(useHighlightedCode(code, "json"))
</script>

<CodeBlock>
  <CodeBlockContent>
    {#each lines as line, index (index)}
      <CodeBlockLine><HighlightedLine tokens={line} /></CodeBlockLine>
    {/each}
  </CodeBlockContent>
</CodeBlock>
```

<!-- ::end:only -->

<!-- ::start:only solid/kirana,solid/ark,solid/uisdk -->

```tsx showLineNumbers
import {
  HighlightedLine,
  useHighlightedCode,
} from "@/lib/use-highlighted-code"

const lines = createMemo(() => useHighlightedCode(code, "json"))

<CodeBlock>
  <CodeBlockContent>
    <For each={lines()}>
      {(line) => (
        <CodeBlockLine>
          <HighlightedLine tokens={line} />
        </CodeBlockLine>
      )}
    </For>
  </CodeBlockContent>
</CodeBlock>
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

It takes functions, and returns a signal.

```ts showLineNumbers
import { HighlightedLine, useHighlightedCode } from "@/lib/use-highlighted-code"

const lines = useHighlightedCode(
  () => code,
  () => "json"
)
```

```html showLineNumbers
<div kuiCodeBlock>
  <pre kuiCodeBlockContent>
    @for (line of lines(); track $index) {
      <span kuiCodeBlockLine><kui-highlighted-line [tokens]="line" /></span>
    }
  </pre>
</div>
```

<!-- ::end:only -->

The highlighter is synchronous, so the first render is already coloured, on the server too. Each token is one of a small set of classes, coloured by `highlight.styles.ts` with GitHub's light and dark colours, each a `light-dark()` pair, as shadcn/ui's.

### Languages

Edit the list in `lib/highlighter.tsx`: each language is a module of TanStack Highlight's, imported there. A language that is not in the list renders as plain text.

<!-- ::preview item="code-block-languages" height="470" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

The list ships with `bash`, `css`, `diff`, `html`, `javascript`, `json`, `jsx`, `markdown`, `python`, `sql`, `tsx`, `typescript` and `yaml`, plus aliases such as `ts`, `js`, `sh` and `yml`.

### Terminal Output

Pass `"ansi"` as the language to render the colors in terminal output. Without it, escape codes show as text.

<!-- ::preview item="code-block-ansi" height="400" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

The colours are the code's nearest token colours (red as a deletion, green as an insertion, dimmed text as a comment), and a colour runs on to the next line until a code resets it, as in a terminal.

### Server Rendering

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

`highlightCode` is the same highlighter without the hook: synchronous, so a server renders the coloured lines and the browser hydrates the same ones.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

`useHighlightedCode` is synchronous, so a server renders the coloured lines and the browser hydrates the same ones: nothing more is to be done.

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx showLineNumbers
import { highlightCode } from "@/lib/highlighter"

export function ServerCode({ code }: { code: string }) {
  const lines = highlightCode(code, "tsx")

  return (
    <CodeBlock>
      <CodeBlockContent lineNumbers>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}
```

<!-- ::end:only -->

### Streaming

The hook highlights the code again each time it changes, so a block that streams in is coloured as it grows.

<!-- ::preview item="code-block-streaming" height="1170" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

### Markdown

Render the message with [TanStack Markdown](https://tanstack.com/markdown) and route fenced code to a `CodeBlock`: its renderer draws a fence as a `pre` naming its language in `data-lang`, around a `code` element holding the text, so `components.pre` draws the `CodeBlock` and `components.code` stays for inline code. (shadcn/ui renders with Streamdown, whose `data-block` marks fenced code.)

<!-- ::preview item="code-block-markdown" height="520" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" runtimes="ai-sdk,tanstack-ai" -->

While the message streams, pass the streaming extension, which leaves out a half-written trailing block until its text arrives. To disable the copy button until the closing fence arrives (Streamdown's `useIsCodeFenceIncomplete`), count the fences in the streamed text: an odd count means the last one is still open.

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

```tsx
<Markdown
  components={{ code: MarkdownCode, pre: MarkdownPre }}
  extensions={[streamingMarkdownExtension()]}
>
  {text}
</Markdown>
```

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

```vue
<template>
  <Markdown
    :source="text"
    :components="{ code: MarkdownCode, pre: MarkdownPre }"
    :extensions="[streamingMarkdownExtension()]"
  />
</template>
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

```tsx
<Markdown
  source={text}
  components={{ code: MarkdownCode, pre: MarkdownPre }}
  extensions={[streamingMarkdownExtension()]}
/>
```

<!-- ::end:only -->

## Accessibility

- `CodeBlockContent` is a `pre` with a `code` element and always sets `dir="ltr"`, so code reads left to right on an RTL page.
- `CodeBlockContent` has `tabIndex={0}`, so keyboard users can focus it and scroll it. Pass `tabIndex={-1}` to remove the tab stop.
- Floating actions show when focus is inside the block, not only on hover, so keyboard users can reach them.
- Line numbers are hidden from screen readers.
- Diff lines carry a `+` or `−` marker as well as a tint, so the change does not rely on color.
- `CodeBlockCopyButton` is labelled "Copy", and a polite live region announces "Copied" after a successful copy.
- Give a wrap toggle `aria-pressed` so its state is announced.
- Give a Show More button `aria-expanded` and point `aria-controls` at the `id` of `CodeBlockContent`.

## API Reference

### CodeBlock

The surface that holds the header, the content and the footer.

| Prop      | Type                         | Default     | Description                                                     |
| --------- | ---------------------------- | ----------- | --------------------------------------------------------------- |
| `variant` | `"default" \| "destructive"` | `"default"` | The tone of the block.                                          |
| `size`    | `"default" \| "sm"`          | `"default"` | `"sm"` has tighter padding and `text-xs` code, for tool output. |
| `sx`      | `Sx`                         | -           | Styles merged with the block's own.                             |

### CodeBlockHeader

A row above the content for a title and actions.

| Prop | Type | Default | Description                          |
| ---- | ---- | ------- | ------------------------------------ |
| `sx` | `Sx` | -       | Styles merged with the header's own. |

### CodeBlockTitle

A filename or a label, with an optional icon. It truncates.

| Prop | Type | Default | Description                         |
| ---- | ---- | ------- | ----------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the title's own. |

### CodeBlockActions

Holds buttons at the end of the header. As a direct child of `CodeBlock`, it floats.

| Prop | Type | Default | Description                           |
| ---- | ---- | ------- | ------------------------------------- |
| `sx` | `Sx` | -       | Styles merged with the actions's own. |

### CodeBlockCopyButton

A ghost icon button that copies `value` to the clipboard. It accepts the props of [`Button`](/docs/components/button).

| Prop    | Type     | Default | Description                          |
| ------- | -------- | ------- | ------------------------------------ |
| `value` | `string` | -       | Required. The text to copy.          |
| `sx`    | `Sx`     | -       | Styles merged with the button's own. |

### CodeBlockContent

The `pre` that scrolls or wraps.

| Prop          | Type              | Default | Description                                                     |
| ------------- | ----------------- | ------- | --------------------------------------------------------------- |
| `children`    | `React.ReactNode` | -       | A string, or a list of `CodeBlockLine`.                         |
| `wrap`        | `boolean`         | `false` | Wrap long lines instead of scrolling.                           |
| `lineNumbers` | `boolean`         | `false` | Number each line. A string child is split into lines.           |
| `startLine`   | `number`          | `1`     | The number of the first line, when `lineNumbers` is set.        |
| `tabIndex`    | `number`          | `0`     | Makes the content focusable so it can be scrolled by keyboard.  |
| `sx`          | `Sx`              | -       | Styles merged with the content's own, such as a maximum height. |

### CodeBlockLine

One line of code.

| Prop      | Type                                                 | Default     | Description                        |
| --------- | ---------------------------------------------------- | ----------- | ---------------------------------- |
| `variant` | `"default" \| "added" \| "removed" \| "highlighted"` | `"default"` | The state of the line.             |
| `sx`      | `Sx`                                                 | -           | Styles merged with the line's own. |

### CodeBlockFooter

A row below the content, such as for a Show More button.

| Prop | Type | Default | Description                          |
| ---- | ---- | ------- | ------------------------------------ |
| `sx` | `Sx` | -       | Styles merged with the footer's own. |

Every part takes Kirana's `sx` in place of `className`: a style, or an array of them, merged with the part's own.

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Angular's parts sit on the elements they draw: `<div kuiCodeBlock>`, `<pre kuiCodeBlockContent>`, `<span kuiCodeBlockLine>`, `<button kuiCodeBlockCopyButton>`. A template cannot split its content into lines, so a numbered block takes its text as `code` (`<pre kuiCodeBlockContent lineNumbers [code]="output">`), or draws its own `CodeBlockLine`s. A `<pre>` keeps every space in its template, so write its lines on one line, as the examples do.

<!-- ::end:only -->

### useHighlightedCode

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,solid/kirana,solid/ark,solid/uisdk -->

```ts
const lines = useHighlightedCode(code, language)
```

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk -->

```ts
const lines = $derived(useHighlightedCode(code, language))
```

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

```ts
const lines = useHighlightedCode(
  () => code,
  () => language
)
```

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk -->

Returns one React node per line, highlighted from the first render.

<!-- ::end:only -->

<!-- ::start:only vue/kirana,vue/ark,vue/reka,vue/uisdk -->

Returns a ref of the lines, each the tokens `HighlightedLine` draws, highlighted from the first render. Either argument may be a getter or a ref.

<!-- ::end:only -->

<!-- ::start:only svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

Returns the lines, each the tokens `HighlightedLine` draws, highlighted from the first render.

<!-- ::end:only -->

A language that is not in the list comes back as plain text.

| Argument   | Type     | Description                                                  |
| ---------- | -------- | ------------------------------------------------------------ |
| `code`     | `string` | The code to highlight. A trailing newline is ignored.        |
| `language` | `string` | A language or alias from `lib/highlighter.tsx`, or `"ansi"`. |

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

Angular's takes both as functions, so a signal works, and returns a signal of each line's tokens, which `HighlightedLine` draws (`lib/angular/use-highlighted-code.ts`):

```ts
protected readonly lines = useHighlightedCode(() => this.code(), () => "ts")
```

```html
<pre
  kuiCodeBlockContent
>@for (line of lines(); track $index) {<span kuiCodeBlockLine><kui-highlighted-line [tokens]="line" /></span>}</pre>
```

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk -->

### Labels

<!-- ::end:only -->

<!-- ::start:only react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk -->

The words Code Block writes itself are props, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                  | Prop          | Default    | Labels key         |
| --------------------- | ------------- | ---------- | ------------------ |
| `CodeBlockCopyButton` | `copyLabel`   | `"Copy"`   | `codeBlock.copy`   |
| `CodeBlockCopyButton` | `copiedLabel` | `"Copied"` | `codeBlock.copied` |

<!-- ::end:only -->

<!-- ::start:only angular/kirana,angular/ng,angular/uisdk -->

The words Code Block writes itself are inputs, each read from the [labels provider](/docs/design-system/labels) when it is not given, and in English when there is none.

| Part                     | Input         | Default    | Labels key         |
| ------------------------ | ------------- | ---------- | ------------------ |
| `kuiCodeBlockCopyButton` | `copyLabel`   | `"Copy"`   | `codeBlock.copy`   |
| `kuiCodeBlockCopyButton` | `copiedLabel` | `"Copied"` | `codeBlock.copied` |

<!-- ::end:only -->
