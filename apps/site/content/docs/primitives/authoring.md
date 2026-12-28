---
title: Building your own
description: What the components are built from is public, so a component of your own is built the same way and behaves the same on every framework.
section: primitives
order: 9
keywords:
  [authoring, controller, parts, signals, runtime, custom component, behaviours]
---

# Building your own

Every component here is made the same way: a controller in plain TypeScript that holds the
behaviour, and a few lines per framework that draw its parts. The building blocks are public.

| Entry                         | What it holds                                                                                                                                                                                                |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@kirana-ui/core`             | The signals, `bindable`, `details`, `flag`, `mergeProps`, `bind`                                                                                                                                             |
| `@kirana-ui/core/authoring`   | The behaviours: presence, popups, placement, lists, roving focus, a grid's cells by row and by column, typeahead, forms, geometry, direction, and an `actionsRef` handle                                     |
| `@kirana-ui/react/runtime`    | What a part's component is made with; `vue`, `svelte` and `solid` have the same entry (Vue's adds `BOOLEAN_ATTRIBUTE` and `booleanAttribute`, for a prop named as a boolean attribute), Angular's is its one |
| `@kirana-ui/web/runtime`      | `defineElement`, for a custom element of your own                                                                                                                                                            |
| `@kirana-ui/react/use-render` | `useRender` and `mergeProps`, for an element of your own that takes `render`                                                                                                                                 |
| `@kirana-ui/vue/primitive`    | `Primitive`, the same for Vue; `@kirana-ui/solid/primitive` and `@kirana-ui/svelte/primitive` add `mergeProps`                                                                                               |
| `@kirana-ui/core/testing`     | The checks, also `@kirana-ui/react/testing` and each adapter's: see [Testing](/docs/primitives/testing)                                                                                                      |

Every behaviour, with what it takes and gives, is listed in each package's `llms.txt`,
under "Building a component of your own".

One of them, `createGridFocus()`, moves by row and by column through a grid's cells, as the
WAI-ARIA grid pattern does: each cell joins with `register(cell)`, which returns its removal, and
`move(event)` moves focus for an arrow, Home, End, Page Up or Page Down (left and right turned in
right-to-left text) and says where it went, leaving a key pressed in a control a cell holds to
that control. Which cell is the stop for Tab is yours to decide.

## A design system on the primitives

A design system wraps the parts in components of its own and adds elements that are no part of
any primitive (a badge, a breadcrumb's link). Each framework has one thing for it:

| Framework | An element of your own, composed as a part is            |
| --------- | -------------------------------------------------------- |
| React     | `useRender({ render, defaultTagName, props, state })`    |
| Vue       | `<Primitive as="span">`, or `as-child`                   |
| Svelte    | `<Primitive as="span">` with a `child` snippet           |
| Solid     | `<Primitive as="span" render={…}>`                       |
| Angular   | A directive of your own: its bindings join the element's |

Each comes from the entry in the table above; Angular needs nothing of the library's for it.

A default for a part you wrap (tooltips that open at once, say) is passed before the caller's
props, so the caller's still wins:

```tsx
function MyTooltip(props: ComponentProps<typeof Tooltip.Root>) {
  return <Tooltip.Root delay={0} {...props} />
}
```

Vue, Svelte and Solid do the same with their own spread. Angular cannot, since a host directive's
inputs are bound only from the element: there the hosting directive gives them with
`hostInputs`, each a function read like a signal.

```ts
hostInputs(KpTooltip, { delay: () => 0 })
```

The merge is the parts' own: classes are joined, styles merged, every handler runs, and `state`
is written as `data-*` attributes. Solid's `mergeProps` is not solid-js's of the same name:
import one under another name where a file uses both.

On Angular a design system's directive hosts the primitive's with `hostDirectives`, and the
primitives are prefixed `kp` so that your own selectors (`kui…`, `ui…`) never meet theirs.
[Frameworks](/docs/primitives/frameworks) has the lines for each, under "Know how … writes
things".

### Names a part writes

Some of what a part writes is a default it works the same without: an `id` its field names it by,
a name (`aria-label`), a role description, a message scroller's `role` and `aria-relevant`. The
same attribute given to the part wins over it. The words among them are the root's too, for every
part at once: its `labels`, or a password input's `toggleLabels`. So a design system gives the root
its words from its own translations, and passes a caller's `aria-label` on to the part.

On Angular the hosting directive gives the root its words with `hostInputs`, and the part follows
a change:

```ts
hostInputs(KpFileUpload, { labels: () => this.words() })
```

| On Angular, a name written as                             | What it does                                                                                   |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `aria-label="…"` or `[attr.aria-label]="…"` in a template | Wins, and the binding is followed. It always holds a value: `undefined` takes the name away    |
| `host: { "aria-label": "…" }` on the hosting directive    | Wins, as the element's own does                                                                |
| `host: { "[attr.aria-label]": "…" }`                      | Holds only until the part says another name, and `undefined` takes the name away: use `labels` |
| An input named `aria-label` on a directive hosting a part | Takes a caller's `[aria-label]` from the element, so the part's own name stands: declare none  |

A remove button of a file upload or a tags input is named "Remove" and its item whatever it shows.
One with words of its own ("Delete") is given a name that holds them, by `labels.remove` or its own
`aria-label`.

## The shape of a controller

```ts
createX(props: ReadonlySignal<XProps>, around?) => { ...signals, ...parts, mount() }
```

- **`props` is a signal.** The adapter keeps it up to date; the controller reads it with `.get()`
  where a change should be followed and `.peek()` where it should not.
- **`around` is what the component is inside**, when it is inside something: what its adapter
  found in context, each optional (`{ field }` for a control in a Field, `{ direction }` under a
  direction provider, `{ parent }` for a submenu). It is given once, when the controller is made.
  A controller that is inside nothing takes no second argument.
- **A part is `{ props, attach }`.** `props` is a signal of what goes on its element: attributes
  by their HTML names, handlers by camel-cased event names. A boolean state is `""` or absent,
  written with `flag()`. `attach(element)` does the DOM work and returns its undo.
- **Nothing touches the DOM when the controller is made**, so a server makes one and reads its
  parts.
- **A value is a `bindable`**: the caller's when they give `value`, the component's own when they
  do not. Its `set(value, details)` calls the change callback, which may `details.cancel()`.
- **A change says why**: `details(reason, event)` carries the reason, the event and its source.
  The reasons are data: a part's definition names each callback it takes and the reasons it is
  told (`callbacks: { onValueChange: { reasons: ["press"] } }`, with `cancelable: false` for one
  told of a change already made, whose details are a `ChangeNotice`), and
  `ReasonOf<(typeof rating)["root"], "onValueChange">` types the callback's `details` with them.
- **A root moved from outside takes `actionsRef`.** Its handle is its actions with
  `...handleOf(state)`, which gives `state()` and `subscribe` from a signal of its state, and
  `holdHandle(() => props.get().actionsRef, handle)`, started in `mount()`, keeps the handle in
  the caller's object while the component is in the page and returns the stop.

[Build a component](/docs/primitives/build-a-component) walks through one from an empty folder: a
reactions bar, with its state, its arrow keys, its names and three ways to style it.

The guide in the repository builds a rating end to end, on every framework, and its example is a
test: [docs/authoring.md](https://github.com/kirana-style/primitives/blob/main/docs/authoring.md).
