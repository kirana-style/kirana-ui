---
title: Custom elements
description: "Every component as a custom element with no shadow root: the element holds the component, and its parts are the page's own elements."
section: primitives
order: 7
keywords:
  [custom elements, web components, html, no framework, kui-part, template]
---

# Custom elements

`@kirana-ui/web` is every component as a custom element, for a page with no framework. Importing
an entry defines its element; `@kirana-ui/web` alone defines them all.

```html
<kui-dialog>
  <button kui-part="trigger">Open</button>
  <div kui-part="portal">
    <div kui-part="backdrop" class="backdrop"></div>
    <div kui-part="popup" class="dialog">
      <h2 kui-part="title">Edit profile</h2>
      <button kui-part="close">Close</button>
    </div>
  </div>
</kui-dialog>

<script type="module">
  import "@kirana-ui/web/dialog"
</script>
```

- **The element holds the component and draws nothing.** It has no shadow root and no box
  (`display: contents`), so your CSS reaches everything.
- **Every part is your own element**, named by `kui-part`, the root among them: where a component's
  root draws an element on the frameworks (an accordion, pagination's `<nav>`), you write it as
  `kui-part="root"` inside the custom element. A component whose root draws none (a dialog, a
  select) has no such part. The page it makes is the page the framework adapters draw: the
  library compares the two in its tests.
- **A part's role, ARIA and state attributes are written over the element's own.** An attribute
  the part has no value for stays yours (`aria-controls="note"` while the panel is not in the
  page), and a part that writes its own text (a calendar's heading, a meter's value) writes it only
  while its element has no content of its own.
- **A default gives way to your element's own**: an `id`, an `aria-label`, a `role`, an
  `aria-relevant` or an `aria-roledescription` that the part works the same without. Write yours in
  the HTML, since one first written after the part is bound is replaced by the part's next value.
  The words among them are also the root's `labels` property, for every part at once.
- **A part that is not shown is taken out of the page**, and put back where it was.
  `kui-keep-mounted` keeps it.
- **A `portal` part is drawn at the end of `<body>`** while the component is open.

## Props, values and changes

A prop is an attribute in kebab case (`default-open`, `side-offset` on a positioner as
`kui-side-offset`) and a property of the same name in camel case. A prop that is a function or an
object is a property only.

```js
const dialog = document.querySelector("kui-dialog")
dialog.open = true

dialog.addEventListener("open-change", (event) => {
  const { open, details } = event.detail
  if (details.reason === "escape-key") event.preventDefault() // keeps it open
})
```

A change is an event named for its callback (`open-change`, `value-change`, `checked-change`),
with the value and the same `details` as on the frameworks. Preventing it refuses the change.

A part's own options are `kui-` attributes: `kui-value` for an item, `kui-disabled`, `kui-index`,
`kui-label`. The component's id is `kui-id`.

A positioner takes its options the same way:

| Attribute                                                | What it says                                                     |
| -------------------------------------------------------- | ---------------------------------------------------------------- |
| `kui-side`, `kui-align`                                  | The side of the anchor, and where along it                       |
| `kui-side-offset`, `kui-align-offset`                    | Pixels from the anchor, and along the side                       |
| `kui-collision-padding`                                  | Pixels kept from the edges it is held inside                     |
| `kui-collision-boundary`                                 | The id of the element it is held inside                          |
| `kui-anchor`                                             | The id of the element it is placed against, when not its trigger |
| `kui-sticky`, `kui-arrow-padding`, `kui-position-method` | As the options of the same names on the frameworks               |

What an attribute cannot say (an offset as a function, a boundary as a rectangle, a padding for
each side, `collisionAvoidance`) is the `positioning` property of the custom element, read as
the popup comes into the page. An attribute on the positioner comes before the same option
there.

```js
document.querySelector("kui-popover").positioning = {
  sideOffset: ({ anchor }) => anchor.height / 2,
}
```

TypeScript knows each element by its tag: `document.querySelector("kui-dialog")` has its props as
properties and its events with their `detail`. The types they name are exported by the package
root: `import type { ChangeDetails } from "@kirana-ui/web"`.

## Components inside components

A component reads the one it is written in. A control inside `<kui-field>` is the field's, a
`<kui-toggle>` inside `<kui-toggle-group>` is one of the group's, and a `<kui-menu>` inside a
menu is its submenu.

## Lists

A list the component draws (a calendar's months and weeks, a toast for each message, pagination's
pages, a combobox's `collection` of the items given as data) is written once, as a template where
the list goes:

```html
<kui-pagination count="200">
  <nav kui-part="root">
    <button kui-part="previous">Previous</button>
    <template kui-each="items">
      <button kui-part="item" kui-when="page">{page}</button>
      <span kui-part="ellipsis" kui-when="ellipsis">…</span>
    </template>
    <button kui-part="next">Next</button>
  </nav>
</kui-pagination>
```

The element stamps a copy for each entry. An entry that stays keeps its elements, so focus is not
lost. `{name}` in text and attributes is the entry's value of that name, `kui-when` keeps an
element for entries of one type, and a template inside a copy is a list of that entry's own (a
week's days).

Each component's page under [Components](/docs/primitives/components) shows it as custom
elements: choose Custom elements in the code beside its demo.
