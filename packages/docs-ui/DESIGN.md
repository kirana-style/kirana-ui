# The docs framework: design note

The site's documentation runs on three parts: `@kirana-docs/core`, the published engine
(https://github.com/kirana-style/kirana-docs), the docs frame installed from that project's registry
(`apps/site/src/components/docs`, with its behaviour in `@kirana-docs/react`), and this package, what
a page is written with. This note records how they divide it, the contract between this package and
the app, and the decisions that are not obvious from the code.

## The split

| Package               | Owns                                                                                                                                                                                                                                              | Knows about React? |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| `@kirana-docs/core`   | Content: frontmatter, the markdown parse and its build-time extensions, highlighting, the manifest (pages, nav, posts), the search index and scorer, `llms.txt`, `llms-full.txt` and a markdown twin per page, and `createPages` for lazy loading | No                 |
| the docs frame        | Presentation round a page: the bar with its section tabs, the sidebar, the search, the breadcrumb, the page's menu, the pager, the table of contents. The app gives it Bloom's marks and colours (`apps/site/src/components/docs-frame.tsx`)      | Yes                |
| `@workspace/docs-ui`  | Presentation in a page: the markdown components, accents, the fields, brand icons                                                                                                                                                                 | Yes                |
| the app (`apps/site`) | The site: routes, the site header and footer, its own pages, the content itself, and the configuration that binds the two                                                                                                                         | —                  |

The engine runs at build time (`generate()`), writes plain files into the app, and has no runtime of its own
beyond `createPages` and `search`. docs-ui never reads the file system; everything it shows comes through
`DocsProvider`.

## The contract: `DocsConfig`

An app renders `<DocsProvider value={config}>` once, near the root. docs-ui reads nothing else. The frame
has a provider of its own (`@kirana-docs/react/provider`); `SiteDocsProvider` gives both the same data.

| Field      | What the app supplies                                                           |
| ---------- | ------------------------------------------------------------------------------- |
| `Link`     | Its router's link, taking `href` and `sx`. docs-ui never imports a router.      |
| `nav`      | The generated nav groups, for a section's pages as cards.                       |
| `pages`    | The generated page list.                                                        |
| `pageIcon` | Optional: a logo for a page (a framework's), shown beside links in table cells. |

## Markdown

- The engine parses with `@tanstack/markdown` and highlights with `@tanstack/highlight` **at build time**; a
  code block reaches the browser as markup plus its source for the copy button. No highlighter ships.
- Components are HTML comments: `<!-- ::name attr="…" -->`, or a block with `::start:` / `::end:`. The
  app registers what each renders (`createMarkdownComponents({ … })`); `install` is built in and renders
  package-manager tabs, while the markdown twins expand it into plain `npm install` lines for language
  models.
- Any other comment on a line of its own is a note for tools (`<!-- prettier-ignore -->`) and is dropped
  before parsing. The formatter runs with `semi: false` and would otherwise put `;` before a JSX line that
  follows an import.

## Styling decisions

- **Kirana throughout.** Components take `sx`; Base UI parts get `{...styleProps(…)}`, since
  installed components do not read `sx`.
- **Accents are one variable token.** `accent.base` is assigned on a subtree (`sx={accents.forest}`); every shade is mixed where it is used (`tint(percent)`), because
  a variable token's default is resolved on `:root` and cannot be pre-mixed per subtree. shadcn/ui's docs
  have no hues, so every accent is the design's foreground: the text reads in the ink of the design the
  reader chose.
- **Colour lives in fields.** A page is plain; colour comes only as a field (`kit/bloom.ts`: several
  colours run into each other with film grain, nine colourways), as the rim of a callout and behind a
  primitive's demo, and small in the frame, which the app gives its marks.
- **Callouts** are a card of the page's white in a rim of their kind's colourway, all round, never a
  stripe down one side; their role is `note`, not `alert`. **Steps** are a guide's numbered headings, drawn with the
  number in a marker, so no frontmatter is needed.
- **Brand logos** come from simple-icons (CC0) and are drawn in the product's colour, unless that colour
  would vanish in one scheme (luminance below 0.08 or above 0.75), in which case they take the text colour.
  One rule, both schemes.

## Where it goes

The Markdown components become the Kirana Docs registry's next, as the frame has, and this package goes
with them.
