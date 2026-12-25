# The components' own words

A few words come with the components, in English: the names a screen reader announces ("Close" on
a dialog's close button, "Toggle Sidebar", "Loading", "More pages") and the words a button shows
when it is given none (a pagination's "Previous" and "Next", a questionnaire's "Skip").

**Never edit an installed component to change them.** The registry keeps that file, and `ui add`
will not replace a file you changed without `--overwrite`. Each word is a prop of the part that
writes it:

- `label`: the part's own name, whether it is written as `aria-label` or as hidden text
  (`<Spinner label="Chargement" />`, `SidebarTrigger`, `CarouselPrevious`, `PaginationEllipsis`).
- `<control>Label`: the name of a control the part draws inside it (`DialogContent`'s and
  `SheetContent`'s `closeLabel`; `copyLabel` and `copiedLabel` on a copy button).
- `text`: the words a part shows (`PaginationPrevious`'s `text`, beside its `label`).
- `children`: where the words are the part's content (`QuestionnaireNext`, `TourPrevious`).

To translate them all, wrap the app once in React's `LabelsProvider` (the `labels` item, installed
with every component that writes a word), giving only the strings you change:

```tsx
import { LabelsProvider } from "@/lib/kirana/labels-provider"

;<LabelsProvider
  labels={{ dialog: { close: "Fermer" }, spinner: { label: "Chargement" } }}
>
  {children}
</LabelsProvider>
```

A part reads its own prop, then the nearest provider, then the English default; an inner provider
changes only what it names. The keys and their defaults are `LABELS` in `@/lib/kirana/labels`,
keyed by component and string (`pagination.previousLabel`, `sidebar.mobileTitle`), and each
component's docs page lists its own under **Labels**. A string that names something the part
knows only as it draws is a function (`fileUpload.remove: (file) => …`). On Kirana Primitives,
`Calendar` takes react-day-picker's `labels` too; react-day-picker's own calendar is translated by
its `locale`, React Aria's by its `I18nProvider`.

The provider is React's for now: on Vue, Svelte, Solid and Angular the components still write the
English words. The site's guide: `/docs/design-system/labels.md`.
