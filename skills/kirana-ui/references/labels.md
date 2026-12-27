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
  `SheetContent`'s `closeLabel`; `copyLabel` and `copiedLabel` on a copy button; on Vue, Svelte,
  Solid and Angular, `Toaster`'s `closeLabel` for every toast's close button).
- `text`: the words a part shows (`PaginationPrevious`'s `text`, beside its `label`).
- `children`: where the words are the part's content (`QuestionnaireNext`, `TourPrevious`): Vue's
  default slot, Angular's content.

The names are the same on every framework. Vue writes a prop as Vue does (`close-label="Fermer"`);
Angular's are inputs on the part's selector (`<div kuiDialogContent closeLabel="Fermer">`), and its
combobox's clear button is `kuiComboboxInput`'s `clearLabel`.

To translate them all, wrap the app once in the labels provider (the `labels` item, installed with
every component that writes a word), giving only the strings you change:

| Framework | Provider                                                                                                                             | A part reads                          |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- |
| React     | `<LabelsProvider labels={…}>` from `@/lib/kirana/labels-provider`                                                                    | `useLabels("dialog").close`           |
| Vue       | `<LabelsProvider :labels="…">` from `@/lib/kirana/vue/labels-provider`                                                               | `useLabels("dialog")`, a computed ref |
| Svelte    | `<LabelsProvider {labels}>` from `@/lib/kirana/svelte/labels-provider`                                                               | `useLabels("dialog")()`               |
| Solid     | `<LabelsProvider labels={…}>` from `@/lib/kirana/solid/labels-provider` (`solid2/` on UI SDK and Kirana Primitives)                  | `useLabels("dialog")()`               |
| Angular   | `provideLabels({…})` in `providers`, or `<ng-container kuiLabelsProvider [labels]="…">`, from `@/lib/kirana/angular/labels-provider` | `injectLabels("dialog")()`            |

```tsx
import { LabelsProvider } from "@/lib/kirana/labels-provider"

;<LabelsProvider
  labels={{ dialog: { close: "Fermer" }, spinner: { label: "Chargement" } }}
>
  {children}
</LabelsProvider>
```

A part reads its own prop, then the nearest provider, then the English default; an inner provider
changes only what it names, and a provider's labels may change while the page is open. The keys
and their defaults are `LABELS` in `@/lib/kirana/labels`, one object for every framework, keyed by
component and string (`pagination.previousLabel`, `sidebar.mobileTitle`), and each component's
docs page lists its own under **Labels**. A string that names something the part knows only as it
draws is a function (`fileUpload.remove: (file) => …`). The calendar the registry draws itself
(Kirana Primitives on every framework, every base of Vue, Svelte, Solid and Angular) takes
react-day-picker's `labels`; react-day-picker's own calendar is translated by its `locale`, React
Aria's by its `I18nProvider`.

`CommandDialog` takes its own `title` and `description`, and `CommandList` its name as `label` on
React and `aria-label` elsewhere (`command.title`, `command.description`, `command.list`; React Aria
names the list itself, and `command.search` names its search field when it has no placeholder). The
questionnaire's progress and errors (`questionnaire.progress`, `progressLabel`, `requiredError`,
`optionalError`) follow the provider on Vue, Svelte, Solid and Angular. React's questionnaire is
shadcn/ui's own package, which writes them in English: there, give `QuestionnaireProgress` its own
`aria-label`, `aria-valuetext` and children, and `QuestionnaireError` its children.

The site's guide: `/docs/design-system/labels.md`.
