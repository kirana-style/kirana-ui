---
title: Preset codes
description: A whole design, every axis, in a short code you can share, paste or give to init.
section: start
order: 5
keywords: [preset, code, design, share, k code, shadcn preset]
---

# Preset codes

A preset code is a whole design in a few characters: the style, the base colour,
the theme, the chart colours, the fonts, the radius, the icon library, the menus,
and the framework and base. Nothing is stored anywhere; the code holds it.

```text
k17w5DhWVc  the default: Nova, Neutral, Inter, Lucide, Kirana Primitives on React
k0          the same on Base UI
klmNKQS     Lyra on Stone, the blue theme, square corners
```

Kirana UI writes `k` codes. It also reads shadcn/ui's own `a` and `b` codes, so a
preset made on shadcn/ui's site opens here as it looks there, with React on Kirana
Primitives, the default, for the framework and base those codes do not hold.

## Where a code comes from

**Customize**, at the bottom of the pages that draw the registry's components, changes the site's
design as you point at each value.
[Create](/create), the **Create** button in the header, is the full editor, with the code at the
bottom of its panel: lock axes and shuffle the rest, undo,
open a code or a link, choose the framework, base and template, and get the commands that start a
project in that design. The site keeps your choice for your next visit, and every page, preview and
component's installed code shows it.

## Where a code goes

- **A new project:** `npx @kirana-style/registry init --template vite-react my-app --preset klmNKQS`.
- **A project you have:** `npx kirana-style ui preset klmNKQS` changes its design and
  places every installed component again.
- **A preview:** any preview page takes `?preset=`, as
  `/preview/react/kirana/button-demo?preset=klmNKQS`; the axes also go one by one,
  as shadcn/ui's do: `?style=lyra&theme=blue`.

## Codes stay readable

A value is only ever added at the end of its axis's list, each axis's default is
its first value, and a new axis comes after the last. So a code made today means
the same design after any release. The base is the one axis whose default is not
its first value: Kirana Primitives came after the other bases, so the default
design's code is `k17w5DhWVc`, and `k0` stays React on Base UI.
