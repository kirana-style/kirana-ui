---
title: Right to left
description: Components written in logical properties, for pages that read right to left.
section: design
order: 8
keywords:
  [rtl, right to left, direction, dir, arabic, hebrew, logical properties]
---

# Right to left

The components are written in logical properties (`paddingInlineStart`,
`insetInlineEnd`), so they follow the page's direction: set `dir="rtl"` on
`<html>`.

A new project can start that way: `--rtl` sets `dir="rtl"` on `<html>` for you,
in `init` or later in `preset`.

<!-- ::install run="@kirana-style/registry init --template vite-react my-app --rtl" -->

<!-- ::preview item="card-rtl" height="480" direction="rtl" -->

Each component's page shows it right to left, in Arabic or Hebrew, under **RTL**.

The headless libraries need to know too, for keyboard navigation and positioning.
Every base has a `direction` item for it:

- **Base UI:** wrap your app in `DirectionProvider` from
  `@base-ui/react/direction-provider`, with `direction="rtl"`.
- **React Aria:** wrap it in `I18nProvider` from `react-aria-components` with a
  right-to-left locale, such as `locale="ar"`.
- **UI SDK and Kirana Primitives on React:** wrap it in the `direction` item's
  `DirectionProvider`, with `direction="rtl"`.
- **Vue, Svelte and Solid:** wrap it in the `direction` item's `DirectionProvider`
  with a right-to-left locale, `locale="ar"`: Ark UI's `LocaleProvider`, Reka UI's
  `ConfigProvider`, or the registry's own, which the other bases' parts read.
- **Angular:** wrap it in the `direction` item's
  `<ng-container kuiDirectionProvider direction="rtl">`.

A popup that slides in from a logical side slides from the other way when the text
runs right to left, as shadcn/ui's do. Every preview takes `?rtl=true`, as
`/preview/react/kirana/select-example?rtl=true`, and a right-to-left demo takes the
language it is read in, `?lang=ar`, `he` or `en`, as
`/preview/react/kirana/card-rtl?lang=he`.
