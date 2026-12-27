# Tokens, dark mode and icons

## Tokens and scales

`npx kirana-style export` gives the design system's real tokens, themes and recipes, by their
names. They are imported from the files `init` wrote: `theme` and `radius` from
`@/lib/kirana/tokens` (`theme.primary`, `radius.md`), the scales from `@/lib/kirana/scales`
(`spacing(4)`, a function). Use those names; never hard-code a colour or a size the tokens have.

An installed style module is written for the project's one design, so its lengths are written
out (`"0.5rem"`): that is the installer's output, not the way to write a style of your own. Its
text sizes stay tokens of the type scale (`fontSize.sm`, a size between the steps
`` `calc(0.625rem * ${font.scale})` ``), which the project's theme rescales; a style of your own
takes them from `@/lib/kirana/scales` (`fontSize.sm`, `fontSizeOf("0.625rem")`).

Code migrated from Tailwind with `kirana-style migrate tailwind` (which needs
`presets: [scales()]`, from `@kirana-style/preset-scales/preset`, in `kirana.config.ts`) takes
`text-sm` from the preset's constants, which the theme does not rescale, unless the
configuration points the grammar at the design's own scales, by the project's alias for
`lib/kirana`:

```ts
utilities: {
  scales: {
    fontSize: [{ module: "@/lib/kirana/scales", export: "fontSize" }],
    color: [{ module: "@/lib/kirana/tokens", export: "theme" }],
    radius: [{ module: "@/lib/kirana/tokens", export: "radius" }],
  },
},
```

A bracketed size still comes out as its length (`text-[10px]` is `"10px"`): write it
`fontSizeOf("10px")`.

Change the design with `npx kirana-style ui preset <code>`, never by editing every file.

## The project's own theme

Colours, fonts, the text's size or the corners' radius of the project's own go in `lib/brand.ts`,
which a template starts with: three `defineTheme`s over the tokens (`theme`, `font`,
`radiusBase`), exported together as `brand` and put on `<body>`. Never edit `lib/kirana/` for
this: the registry owns those files and `ui add`, `ui update` and `ui preset` rewrite them, where
they never write `brand.ts`.

It is on `<body>` because the design's values are set on `<html>` by rules that outrank a theme on
that element; one element down it holds for the page and its popups. Set `heading` beside `sans`
when changing the family: headings take the design's family from `<html>`, not the body's. A
family that reads small at the components' sizes takes `scale` in the same theme (`font.scale`, 1
by default, `"1.0625"` a little larger): it multiplies every component's text size and the
page's, so never edit the sizes one by one; spacing keeps its lengths. A project
without the file adds it and gives `<body>` the theme (`<body sx={brand}>`, or
`document.body.className = props(...brand).className ?? ""` where `<body>` is static HTML).

## Colours and dark mode

Colours are tokens, themes are `defineTheme`, and every colour is a `light-dark()` pair. Dark mode
is `data-mode` on `<html>` (`light`, `dark`, or `system` or left out for the system's), which the
installed `lib/kirana/document.ts` reads; never a `dark:` variant or `prefers-color-scheme` in a
component. Kirana's own docs also show `mode` handles from `@kirana-style/core`: a Kirana UI
project uses `data-mode`, not both.

## A light, dark and system switch

Asked for one, follow the site's guide and do not write your own:
`/docs/design-system/dark-mode.md`, at `https://ui.kirana.style`. Its steps 2 and 3 are the cookie
and the switch, built from the registry's Dropdown Menu; on a framework with a server, its step 6
reads the cookie there, so the page arrives in the reader's mode with no script and no hydration
warning.

A project started from a template has the cookie and the before-paint script already
(`lib/theme.ts`, used by the starter page's plain menu, `components/home.menu.ts`): build on them,
do not add a second store.

## Icons

Icons are the project's icon library, imported from its package. The registry names each icon once
per library; installing writes your library's own component (`ui.iconLibrary` in
`kirana.config.ts`: `lucide-react` for Lucide on React, `@lucide/vue` on Vue). Import more from the
same package.

`init` installs no icon package: the first component that draws an icon brings it. For an icon of
your own before that, install the package the table in `/docs/design-system/icons.md` (Packages)
names for the framework; where it says inline, the library has none there, and the icon is an
`<svg>`.

An icon is a component from a package, so it does not read `sx`: on React spread
`{...styleProps(styles.icon)}` (`props as styleProps` from `@kirana-style/core`), as the installed
files do. The same holds for any other package's component (a router's `Link`): `check` reports
`sx-on-external-component` for it. An icon's size comes from the component it sits in; do not size
it yourself.
