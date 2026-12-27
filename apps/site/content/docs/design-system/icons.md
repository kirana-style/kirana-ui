---
title: Icons
description: Five icon libraries, and how a component draws whichever one your project uses.
section: design
order: 4
keywords: [icons, lucide, hugeicons, tabler, phosphor, remix icon]
---

# Icons

The icon library is an axis like the others: Lucide (the default), Hugeicons,
Tabler, Phosphor or Remix Icon.

A component names each icon once for every library, as shadcn/ui's do (the select's
trigger):

```tsx
<IconPlaceholder
  lucide="ChevronDownIcon"
  tabler="IconSelector"
  hugeicons="UnfoldMoreIcon"
  phosphor="CaretDownIcon"
  remixicon="RiArrowDownSLine"
/>
```

When you install, each placeholder becomes your library's own component, imported
from its package (`lucide-react` for Lucide on React, `@lucide/vue` on Vue), and
the package is installed with it. Where the library has no package for your
framework, the icon is written into the file as an inline `<svg>`, read from the
library's published data, with its licence notice in a comment. Your project's
library is `ui.iconLibrary` in `kirana.config.ts`, set from your preset.

An icon's size is the control's: a button, a menu row or an input sizes the icons
inside it, so an icon needs no size of its own.

## Packages

`kirana-style ui init` installs no icon package, whatever library your preset
names: the first component that draws an icon brings the package, at its newest
release. To draw an icon of your own before that, install the package your
framework takes, from this table:

| Library    | Packages, by framework                                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Lucide     | React `lucide-react`, Vue `@lucide/vue`, Svelte `@lucide/svelte`, Solid 1 `lucide-solid`, Solid 2 `@lucide/solid`, Angular `@lucide/angular` |
| Hugeicons  | React `@hugeicons/react`, Vue `@hugeicons/vue`, Svelte `@hugeicons/svelte`, each with `@hugeicons/core-free-icons`                           |
| Tabler     | React `@tabler/icons-react`, Vue `@tabler/icons-vue`, Svelte `@tabler/icons-svelte`, Solid 1 `@tabler/icons-solidjs`                         |
| Phosphor   | React `@phosphor-icons/react`, Vue `@phosphor-icons/vue`, Svelte `phosphor-svelte`                                                           |
| Remix Icon | React `@remixicon/react`, Vue `@remixicon/vue`                                                                                               |

Solid 1 is Solid on Ark UI; Solid on Kirana Primitives and on UI SDK is Solid 2.
A framework a library's row leaves out has no package for it, and its icons are
inline: the components' icons are `<svg>` elements in their files, and one of
your own is an `<svg>` too. On Angular, a Lucide icon `@lucide/angular` lacks,
and one a part draws on its own element, is inline as well.

## On this site

The previews draw all five: Lucide at once, and each other library the first
time a design names it, with Lucide's icons in its place while it loads.
