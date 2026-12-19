---
title: Generative UI
description: An agent answers with an interface built from your components. json-render's shadcn/ui catalog, drawn with Kirana UI's components on every framework and base, streamed through the AI SDK or TanStack AI.
section: ai
order: 4
status: partial
keywords:
  [
    generative ui,
    json-render,
    catalog,
    spec,
    ai sdk,
    tanstack ai,
    streaming,
    a2ui,
    declarative,
  ]
---

# Generative UI

An agent can answer with an interface made of your components: a form to fill in, tabs to
compare, a table. The model chooses from a catalog of components and fills in their props. It
never writes code that runs.

The catalog is [json-render](https://json-render.dev)'s shadcn/ui catalog: the same 36
components, with the same names and props. A prompt or an agent written for that catalog works
here unchanged. Kirana UI draws each component with the ones your project installed, in your
design, with no Tailwind.

<!-- ::preview item="json-render-demo" height="1100" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" runtimes="ai-sdk,tanstack-ai" -->

The first reply is already drawn: a form the model composed. Fill it in and press **Join the
beta**: its checks run, and the alert appears only once the form is valid. Press **Send message**
and the next reply streams in, one element at a time, with tabs that show one plan at a time.

## What is built

Every framework and base has all 36 components of the catalog, the demo above and a page that
shows every component.

| Framework and bases                                   | What draws the screen                                                              |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------- |
| React: Base UI, React Aria, UI SDK, Kirana Primitives | json-render's React renderer, `@json-render/react`                                 |
| Vue: Ark UI, Reka UI, UI SDK, Kirana Primitives       | json-render's Vue renderer, `@json-render/vue`                                     |
| Svelte: Ark UI, Bits UI, UI SDK, Kirana Primitives    | json-render's Svelte renderer, `@json-render/svelte`                               |
| Solid on Ark UI (Solid 1)                             | json-render's Solid renderer, `@json-render/solid`                                 |
| Solid on UI SDK and Kirana Primitives (Solid 2)       | Kirana UI's own, on json-render's core: json-render's Solid renderer needs Solid 1 |
| Angular: NG Primitives, UI SDK, Kirana Primitives     | Kirana UI's own, on json-render's core: json-render has no Angular renderer        |

| Runtime     | How the screen arrives                                                                |
| ----------- | ------------------------------------------------------------------------------------- |
| The AI SDK  | As `data-spec` parts of the reply, which json-render's transform writes on the server |
| TanStack AI | As lines in the reply's text, which the browser separates from the prose              |

## How it works

1. The model gets the catalog as its system prompt, `catalog.prompt({ mode: "inline" })`. It
   answers with prose, then with the screen as JSON Patch lines: the root element, the starting
   state, then each element.
2. On the AI SDK, json-render's transform on your server, `pipeJsonRender()`, turns those lines
   into `data-spec` parts of the message. On TanStack AI, the lines stay in the reply's text, and
   `splitSpecText()` separates them from the prose in the browser.
3. `JsonRender` draws the screen with your components as its elements arrive. A value bound with
   `{ "$bindState": "/path" }` lives in the screen's state. A button's press runs an action, such
   as `setState` or `validateForm`. An element with `visible` shows only while the state matches.

A model writing for this catalog writes data, not code. Every element names one of the 36
components, and a type the catalog does not have draws nothing.

## Installation

<!-- ::installation name="json-render" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

It installs:

| File                                                                     | What it holds                                                                   |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| `ui/json-render`                                                         | Each component of the catalog, drawn with yours, and `JsonRender`               |
| `lib/kirana/json-render.ts`                                              | The catalog's components as data, the same on every framework                   |
| `ui/json-render.styles.ts`                                               | The catalog's layout and text: Stack, Grid, Heading, Text, Link and Image       |
| `lib/kirana/angular/json-render.ts`, `lib/kirana/solid2/json-render.tsx` | On Angular and on Solid 2 only: the renderer, with json-render's renderers' API |

It also installs every component the catalog draws with.

## Usage

### In the browser

A reply holds prose and, where the model wrote one, a screen. Draw the screen with `JsonRender`,
and pass `loading` while the reply streams.

<!-- ::start:tabs -->

### AI SDK

```tsx title="src/reply.tsx" showLineNumbers
import { useJsonRenderMessage } from "@json-render/react"
import type { UIMessage } from "ai"

import { JsonRender } from "@/components/ui/json-render"

export function Reply({
  message,
  streaming,
}: {
  message: UIMessage
  streaming: boolean
}) {
  // The screen the reply's `data-spec` parts build, and its prose.
  const { spec, text } = useJsonRenderMessage(message.parts)
  return (
    <div>
      {text && <p>{text}</p>}
      {spec && <JsonRender spec={spec} loading={streaming} />}
    </div>
  )
}
```

### TanStack AI

```tsx title="src/reply.tsx" showLineNumbers
import { applySpecPatch, splitSpecText } from "@json-render/core"
import type { Spec } from "@json-render/core"
import type { UIMessage } from "@tanstack/ai-react"
import { useMemo } from "react"

import { JsonRender } from "@/components/ui/json-render"

export function Reply({
  message,
  streaming,
}: {
  message: UIMessage
  streaming: boolean
}) {
  const text = message.parts
    .map((part) => (part.type === "text" ? part.content : ""))
    .join("")
  // The reply's prose, and the screen its patch lines build. A line still being
  // written does not parse yet: it is left out of the prose.
  const { prose, spec } = useMemo(() => {
    const screen: Spec = { root: "", elements: {} }
    const words: string[] = []
    for (const segment of splitSpecText(text).segments) {
      if (segment.type === "patch") applySpecPatch(screen, segment.patch)
      else if (!segment.text.trim().startsWith("{")) words.push(segment.text)
    }
    return { prose: words.join("").trim(), spec: screen.root ? screen : null }
  }, [text])
  return (
    <div>
      {prose && <p>{prose}</p>}
      {spec && <JsonRender spec={spec} loading={streaming} />}
    </div>
  )
}
```

<!-- ::end:tabs -->

The other frameworks read a reply the same way. The preview's code shows each one, for each
runtime.

| Framework                          | The screen from the reply's `data-spec` parts                 | Drawn with                                                   |
| ---------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| Vue                                | `useJsonRenderMessage` from `@json-render/vue`                | `<JsonRender :spec :loading />`                              |
| Svelte                             | `buildSpecFromParts` from `@json-render/svelte`               | `<JsonRender {spec} loading={streaming} />`                  |
| Solid on Ark UI                    | `useJsonRenderMessage` from `@json-render/solid`              | `<JsonRender spec={spec} loading={streaming} />`             |
| Solid on UI SDK, Kirana Primitives | `useJsonRenderMessage` from `@/lib/kirana/solid2/json-render` | `<JsonRender spec={spec} loading={streaming} />`             |
| Angular                            | `specFromParts` from `@/lib/kirana/angular/json-render`       | The `kuiJsonRender` directive, with `[spec]` and `[loading]` |

On TanStack AI every framework splits the reply's text with `splitSpecText()` and applies each
patch with `applySpecPatch()`, both from `@json-render/core`, as above.

### On the server

The server builds the same catalog from the installed data, with no component in it, and gives
it to the model as its system prompt.

<!-- ::start:tabs -->

### AI SDK

```ts title="server/chat.ts" showLineNumbers
import { anthropic } from "@ai-sdk/anthropic"
import { defineCatalog, pipeJsonRender } from "@json-render/core"
import { schema } from "@json-render/react/schema"
import {
  convertToModelMessages,
  createUIMessageStream,
  createUIMessageStreamResponse,
  streamText,
} from "ai"
import type { UIMessage } from "ai"

import { components } from "@/lib/kirana/json-render"

const catalog = defineCatalog(schema, { components, actions: {} })

export async function POST(request: Request) {
  // Check who is asking here, as you would for any request to your server.
  const { messages }: { messages: UIMessage[] } = await request.json()

  const result = streamText({
    model: anthropic("claude-opus-5-5"),
    instructions: catalog.prompt({ mode: "inline" }),
    messages: await convertToModelMessages(messages),
    abortSignal: request.signal,
  })

  // The model's patch lines become the reply's `data-spec` parts.
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      writer.merge(pipeJsonRender(result.toUIMessageStream()))
    },
  })
  return createUIMessageStreamResponse({ stream })
}
```

### TanStack AI

```ts title="server/chat.ts" showLineNumbers
import { defineCatalog } from "@json-render/core"
import { schema } from "@json-render/react/schema"
import {
  chat,
  chatParamsFromRequestBody,
  toServerSentEventsResponse,
} from "@tanstack/ai"
import { anthropicText } from "@tanstack/ai-anthropic"

import { components } from "@/lib/kirana/json-render"

const catalog = defineCatalog(schema, { components, actions: {} })

export async function POST(request: Request) {
  // Check who is asking here, as you would for any request to your server.
  let params
  try {
    params = await chatParamsFromRequestBody(await request.json())
  } catch (error) {
    return new Response(String(error), { status: 400 })
  }

  const abortController = new AbortController()
  request.signal.addEventListener("abort", () => abortController.abort())

  // The model's patch lines stay in the reply's text; the browser splits them.
  const stream = chat({
    adapter: anthropicText("claude-opus-5-5"),
    messages: params.messages,
    threadId: params.threadId,
    runId: params.runId,
    systemPrompts: [catalog.prompt({ mode: "inline" })],
    abortController,
  })
  return toServerSentEventsResponse(stream, { abortController })
}
```

<!-- ::end:tabs -->

The schema is the same on every framework. A server takes it from its framework's renderer:
`@json-render/vue/schema`, `@json-render/svelte/schema` or `@json-render/solid/schema`, and on
Angular and Solid 2 the `schema` that `@/lib/kirana/angular/json-render` and
`@/lib/kirana/solid2/json-render` export.

## Every component

The catalog's components, each drawn with Kirana UI's own:

<!-- ::preview item="json-render-example" height="2920" combinations="react/kirana,react/base,react/aria,react/uisdk,vue/kirana,vue/ark,vue/reka,vue/uisdk,svelte/kirana,svelte/ark,svelte/bits,svelte/uisdk,solid/kirana,solid/ark,solid/uisdk,angular/kirana,angular/ng,angular/uisdk" -->

| Kind         | Components and what draws them                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Layout       | `Card` ([Card](/docs/components/card)), `Stack` and `Grid` (the catalog's own layout), `Separator` ([Separator](/docs/components/separator)), `Tabs` ([Tabs](/docs/components/tabs)), `Accordion` ([Accordion](/docs/components/accordion)), `Collapsible` ([Collapsible](/docs/components/collapsible)), `Dialog` ([Dialog](/docs/components/dialog)), `Drawer` ([Drawer](/docs/components/drawer)), `Carousel` ([Carousel](/docs/components/carousel))                                         |
| Data display | `Table` ([Table](/docs/components/table)), `Heading` and `Text` (the catalog's own text), `Image`, `Avatar` ([Avatar](/docs/components/avatar)), `Badge` ([Badge](/docs/components/badge)), `Alert` ([Alert](/docs/components/alert)), `Progress` ([Progress](/docs/components/progress)), `Skeleton` ([Skeleton](/docs/components/skeleton)), `Spinner` ([Spinner](/docs/components/spinner)), `Tooltip` ([Tooltip](/docs/components/tooltip)), `Popover` ([Popover](/docs/components/popover)) |
| Form inputs  | `Input` ([Input](/docs/components/input)), `Textarea` ([Textarea](/docs/components/textarea)), `Select` ([Select](/docs/components/select)), `Checkbox` ([Checkbox](/docs/components/checkbox)), `Radio` ([Radio Group](/docs/components/radio-group)), `Switch` ([Switch](/docs/components/switch)), `Slider` ([Slider](/docs/components/slider)), each in a [Field](/docs/components/field) with its label and its first error                                                                 |
| Actions      | `Button` ([Button](/docs/components/button)), `Link`, `DropdownMenu` ([Dropdown Menu](/docs/components/dropdown-menu)), `Toggle` ([Toggle](/docs/components/toggle)), `ToggleGroup` ([Toggle Group](/docs/components/toggle-group)), `ButtonGroup` ([Button Group](/docs/components/button-group)), `Pagination` ([Pagination](/docs/components/pagination))                                                                                                                                     |

Where json-render's names differ from the components', the catalog's win: a `Button`'s `primary`,
`secondary` and `danger` are Button's `default`, `secondary` and `destructive`, and an `Alert` of
type `error` is Alert's `destructive`.

## A2UI

The registry is also a catalog for [A2UI](https://a2ui.org), Google's protocol for an agent
composing an interface from a client's components (version 1.0), for A2UI's own agents and
renderers. Nothing in Kirana UI draws it yet.

| File                    | What it holds                                                                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/r/a2ui/catalog.json`  | An A2UI v1.0 catalog of 26 components from 14 registry items, each prop typed with A2UI's common types, valid by A2UI's own schema |
| `/r/a2ui/manifest.json` | The same components as plain JSON Schema: each prop, child slot and variant, and the registry item that installs it                |

## What does not exist yet

| Missing                                   | What it means                                                                                                                                                              |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Actions of your own                       | The catalog has json-render's built-in actions (`setState`, `pushState`, `removeState`, `validateForm`) and no others                                                      |
| All of json-render on Angular and Solid 2 | Kirana UI's renderer has no custom directives. An action's `confirm` asks with the browser's own dialog. Angular's has no `$computed` functions; Solid 2's runs no `watch` |
| A run against a model                     | The demos script the model's stream; the server code above follows json-render's and each SDK's documented APIs                                                            |
| A renderer for A2UI                       | The A2UI catalog describes the components; nothing draws it                                                                                                                |

Kirana UI does not run a model or generate a screen itself: your server does, with the catalog.
