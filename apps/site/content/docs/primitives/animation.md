---
title: Animation
description: An entrance starts from data-starting-style and an exit ends at data-ending-style; a part leaves the page when its own motion has ended.
section: primitives
order: 5
keywords:
  [
    animation,
    transition,
    enter,
    exit,
    starting style,
    ending style,
    presence,
    indicator,
    activation direction,
    sortable list,
  ]
---

# Animation

A part that comes and goes (a popup, a panel, a backdrop, a toast) is in the page only while it
is open, and it waits for its own motion before it leaves. You write the motion in CSS; there is
no animation prop.

- For the first style of its entrance the part has `[data-starting-style]`: what it animates in
  from.
- Through its exit it has `[data-ending-style]`: what it animates out to. It is removed when the
  element's own transitions and animations have ended.

Write the hidden style under both, and transition between:

```css
.popup {
  opacity: 1;
  transform: scale(1);
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms,
    transform 150ms;
}

.popup[data-starting-style],
.popup[data-ending-style] {
  opacity: 0;
  transform: scale(0.95);
}
```

CSS animations work the same way: key them on `[data-open]` and `[data-closed]`, and the part
stays until the closing animation ends.

A part with no motion leaves at once.

## A mark that slides

A tabs' or a segmented control's indicator moves to what is chosen, placed from the variables it
is given (see [Styling](/docs/primitives/styling)). Transition its place and size, and leave the
transition off while it has `[data-activation-direction="none"]`: that is where it first lands,
and it should appear there rather than slide in. Once the choice moves, the attribute says which
way (`left`, `right`, `up`, `down`).

```css
.indicator {
  transition-property: left, top, width, height;
  transition-duration: 200ms;
}

.indicator[data-activation-direction="none"] {
  transition: none;
}
```

## Items that make room

While an item of a sortable list is dragged, nothing in the page moves: each item says how far to
draw itself from where it lies (`--sortable-list-item-offset-x`, `-y`), the dragged one following
the pointer and the others making room. Give the items that make room a transition while the list
is dragging, and not the dragged item, so a drop, drawn where the items then lie, does not glide:

```css
.item {
  translate: var(--sortable-list-item-offset-x, 0)
    var(--sortable-list-item-offset-y, 0);
}

.list[data-dragging] > .item:not([data-dragging]) {
  transition: translate 150ms;
}
```

## Keeping a closed part in the page

`keepMounted` keeps a part in the page, hidden, while it is closed. Only these parts take it:

| Kind       | Parts                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| Panels     | `Accordion.Panel`, `Collapsible.Panel`, `Tabs.Panel`, `Tree.Group`                                                       |
| Indicators | `Checkbox.Indicator`, `RadioGroup.Indicator`, and the item indicators of Select, Combobox, Listbox, Menu and ContextMenu |
| Others     | `ScrollArea.Scrollbar`, `Combobox.Clear`, `Autocomplete.Clear`, `Avatar.Image`                                           |

A popup, a backdrop and a toast do not take it: they are in the page only while they are open. On
a custom element's part it is `kui-keep-mounted`.

`Avatar.Image` with `keepMounted` is not hidden by the library: the element loads its picture
itself (so `loading="lazy"` works), and until it has it is `aria-hidden` with `data-loading`, or
`data-error` when it could not. Style it by those.
