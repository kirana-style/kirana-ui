---
title: Labels
description: The words the components write themselves, in your language.
section: design
order: 8.5
keywords:
  [
    labels,
    translation,
    translate,
    i18n,
    localisation,
    language,
    aria-label,
    screen reader,
  ]
---

# Labels

A few words come with the components. Most are names a screen reader announces: "Close" for a
dialog's close button, "Toggle Sidebar" for the sidebar's trigger, "Loading" for a spinner,
"More pages" for a pagination's ellipsis. A few are shown: the "Previous" and "Next" of a
pagination's links, a questionnaire's "Skip" and "Submit", its "Question 1 of 3" and its errors.
They are in English, in shadcn/ui's words.

Each one is a prop of the part that writes it (an input on Angular), so a page can change one
where it uses the part:

<!-- ::start:tabs -->

### React

```tsx
<DialogContent closeLabel="Fermer">…</DialogContent>
<PaginationPrevious href="#" text="Précédent" label="Page précédente" />
<Spinner label="Chargement" />
```

### Vue

```vue
<DialogContent close-label="Fermer">…</DialogContent>
<PaginationPrevious href="#" text="Précédent" label="Page précédente" />
<Spinner label="Chargement" />
```

### Svelte

```svelte
<DialogContent closeLabel="Fermer">…</DialogContent>
<PaginationPrevious href="#" text="Précédent" label="Page précédente" />
<Spinner label="Chargement" />
```

### Solid

```tsx
<DialogContent closeLabel="Fermer">…</DialogContent>
<PaginationPrevious href="#" text="Précédent" label="Page précédente" />
<Spinner label="Chargement" />
```

### Angular

```html
<div kuiDialogContent closeLabel="Fermer">…</div>
<a kuiPaginationPrevious href="#" text="Précédent" label="Page précédente"></a>
<svg kuiSpinner label="Chargement"></svg>
```

<!-- ::end:tabs -->

## The provider

To translate them all at once, wrap the app in the labels provider, from the `labels` item, which
every component that writes a word installs with it. Give it the strings you translate; the others
stay as they are.

<!-- ::start:tabs -->

### React

```tsx title="src/app.tsx"
import { LabelsProvider } from "@/lib/kirana/labels-provider"

export function App({ children }: { children: React.ReactNode }) {
  return (
    <LabelsProvider
      labels={{
        dialog: { close: "Fermer" },
        sheet: { close: "Fermer" },
        sidebar: { toggle: "Afficher ou masquer la barre latérale" },
        pagination: { previous: "Précédent", next: "Suivant" },
        spinner: { label: "Chargement" },
        fileUpload: { remove: (file) => `Retirer ${file}` },
      }}
    >
      {children}
    </LabelsProvider>
  )
}
```

### Vue

```vue title="src/App.vue"
<script setup lang="ts">
import { LabelsProvider } from "@/lib/kirana/vue/labels-provider"
import type { LabelOverrides } from "@/lib/kirana/vue/labels-provider"

const labels: LabelOverrides = {
  dialog: { close: "Fermer" },
  sheet: { close: "Fermer" },
  sidebar: { toggle: "Afficher ou masquer la barre latérale" },
  pagination: { previous: "Précédent", next: "Suivant" },
  spinner: { label: "Chargement" },
  fileUpload: { remove: (file) => `Retirer ${file}` },
}
</script>

<template>
  <LabelsProvider :labels="labels">
    <!-- Your app content -->
  </LabelsProvider>
</template>
```

A part reads the provider through `useLabels("dialog")`, a computed ref, which a template reads as
`labels.close`.

### Svelte

```svelte title="src/App.svelte"
<script lang="ts">
  import type { Snippet } from "svelte"

  import { LabelsProvider } from "@/lib/kirana/svelte/labels-provider"
  import type { LabelOverrides } from "@/lib/kirana/svelte/labels-provider"

  let { children }: { children: Snippet } = $props()

  const labels: LabelOverrides = {
    dialog: { close: "Fermer" },
    sheet: { close: "Fermer" },
    sidebar: { toggle: "Afficher ou masquer la barre latérale" },
    pagination: { previous: "Précédent", next: "Suivant" },
    spinner: { label: "Chargement" },
    fileUpload: { remove: (file) => `Retirer ${file}` },
  }
</script>

<LabelsProvider {labels}>
  {@render children()}
</LabelsProvider>
```

A part reads the provider through `useLabels("dialog")` from `labels-provider.ts`, an accessor,
which its markup reads as `labels().close`.

### Solid

```tsx title="src/app.tsx"
import type { JSX } from "solid-js"

import { LabelsProvider } from "@/lib/kirana/solid/labels-provider"

export function App(props: { children: JSX.Element }) {
  return (
    <LabelsProvider
      labels={{
        dialog: { close: "Fermer" },
        sheet: { close: "Fermer" },
        sidebar: { toggle: "Afficher ou masquer la barre latérale" },
        pagination: { previous: "Précédent", next: "Suivant" },
        spinner: { label: "Chargement" },
        fileUpload: { remove: (file) => `Retirer ${file}` },
      }}
    >
      {props.children}
    </LabelsProvider>
  )
}
```

On UI SDK and Kirana Primitives, which run on Solid 2, the provider is
`@/lib/kirana/solid2/labels-provider`, and `JSX` comes from `@solidjs/web`. A part reads the
provider through `useLabels("dialog")`, an accessor: `labels().close`.

### Angular

```ts title="src/app/app.config.ts"
import type { ApplicationConfig } from "@angular/core"

import { provideLabels } from "@/lib/kirana/angular/labels-provider"

export const appConfig: ApplicationConfig = {
  providers: [
    provideLabels({
      dialog: { close: "Fermer" },
      sheet: { close: "Fermer" },
      sidebar: { toggle: "Afficher ou masquer la barre latérale" },
      pagination: { previous: "Précédent", next: "Suivant" },
      spinner: { label: "Chargement" },
      fileUpload: { remove: (file) => `Retirer ${file}` },
    }),
  ],
}
```

`provideLabels` goes in a component's `providers` too, for the components inside it. In a
template, `LabelsProvider` gives the parts inside it their labels without drawing an element:

```html
<ng-container kuiLabelsProvider [labels]="{ dialog: { close: 'Fermer' } }">
  …
</ng-container>
```

A part reads the labels through `injectLabels("dialog")`, a signal: `labels().close`.

<!-- ::end:tabs -->

A part reads its own prop first, then the nearest provider, then the English default. A provider
inside another changes only the strings it names, so a page in another language can wrap itself in
one of its own. The provider's labels may change while the page is open: the parts follow them.

The strings are `LABELS` in `@/lib/kirana/labels`, one object keyed by component and then by
string, the same on every framework; `LabelOverrides` is the type of what the provider takes. A
string that names something the part knows only as it draws is a function of it: `fileUpload.remove`
is given the file's name, `tour.progress` the step and the number of steps.

## The strings

| Key                             | Default                            | Part and prop                                                  |
| ------------------------------- | ---------------------------------- | -------------------------------------------------------------- |
| `breadcrumb.label`              | `"breadcrumb"`                     | `Breadcrumb`'s `label`, the navigation landmark's name         |
| `breadcrumb.more`               | `"More"`                           | `BreadcrumbEllipsis`'s `label`                                 |
| `carousel.carousel`             | `"carousel"`                       | `Carousel`'s `aria-roledescription`                            |
| `carousel.slide`                | `"slide"`                          | `CarouselItem`'s `aria-roledescription`                        |
| `carousel.previous`             | `"Previous slide"`                 | `CarouselPrevious`'s `label`                                   |
| `carousel.next`                 | `"Next slide"`                     | `CarouselNext`'s `label`                                       |
| `codeBlock.copy`                | `"Copy"`                           | `CodeBlockCopyButton`'s `copyLabel`                            |
| `codeBlock.copied`              | `"Copied"`                         | `CodeBlockCopyButton`'s `copiedLabel`                          |
| `combobox.clear`                | `"Clear"`                          | `ComboboxClear`'s `label`                                      |
| `command.title`                 | `"Command Palette"`                | `CommandDialog`'s `title`                                      |
| `command.description`           | `"Search for a command to run..."` | `CommandDialog`'s `description`                                |
| `command.list`                  | `"Suggestions"`                    | `CommandList`'s `label`, the list's name                       |
| `command.search`                | `"Search"`                         | The search field's name on React Aria, without a `placeholder` |
| `dialog.close`                  | `"Close"`                          | `DialogContent`'s and `DialogFooter`'s `closeLabel`            |
| `jsonRender.carousel`           | `"Cards"`                          | Generative UI's `Carousel`, its name                           |
| `jsonRender.selectPlaceholder`  | `"Select…"`                        | Generative UI's `Select`, when its spec has no placeholder     |
| `messageScroller.label`         | `"Messages"`                       | `MessageScrollerViewport`'s `aria-label`, the region's name    |
| `messageScroller.scrollToEnd`   | `"Scroll to end"`                  | `MessageScrollerButton`'s `label`, `direction="end"`           |
| `messageScroller.scrollToStart` | `"Scroll to start"`                | `MessageScrollerButton`'s `label`, `direction="start"`         |
| `pagination.label`              | `"pagination"`                     | `Pagination`'s `label`, the navigation landmark's name         |
| `pagination.previous`           | `"Previous"`                       | `PaginationPrevious`'s `text`                                  |
| `pagination.previousLabel`      | `"Go to previous page"`            | `PaginationPrevious`'s `label`                                 |
| `pagination.next`               | `"Next"`                           | `PaginationNext`'s `text`                                      |
| `pagination.nextLabel`          | `"Go to next page"`                | `PaginationNext`'s `label`                                     |
| `pagination.more`               | `"More pages"`                     | `PaginationEllipsis`'s `label`                                 |
| `questionnaire.previous`        | `"Previous"`                       | `QuestionnairePrevious`'s `children`                           |
| `questionnaire.skip`            | `"Skip"`                           | `QuestionnaireSkip`'s `children`                               |
| `questionnaire.next`            | `"Next"`                           | `QuestionnaireNext`'s `children`                               |
| `questionnaire.submit`          | `"Submit"`                         | `QuestionnaireSubmit`'s `children`                             |
| `sheet.close`                   | `"Close"`                          | `SheetContent`'s `closeLabel`                                  |
| `sidebar.mobileTitle`           | `"Sidebar"`                        | `Sidebar`'s `mobileTitle`, the sheet's on a narrow screen      |
| `sidebar.mobileDescription`     | `"Displays the mobile sidebar."`   | `Sidebar`'s `mobileDescription`                                |
| `sidebar.toggle`                | `"Toggle Sidebar"`                 | `SidebarTrigger`'s and `SidebarRail`'s `label`                 |
| `spinner.label`                 | `"Loading"`                        | `Spinner`'s `label`                                            |
| `toast.close`                   | `"Close toast"`                    | `ToastClose`'s `label`                                         |
| `toast.label`                   | `"Notifications"`                  | The toaster's `label`, the toasts' region's name               |

The parts and props are React's names, and the other frameworks' are the same, but for these:

| Where                                           | What differs                                                                                                                                                                  |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React Aria                                      | The dialog's `closeLabel` is on `Dialog`, the part that holds its close button there                                                                                          |
| React Aria                                      | `command.list` is not read: React Aria names the command's list itself, from its locale                                                                                       |
| Vue                                             | A prop is written as Vue writes one, `close-label`, and a button's words are its default slot where React's are its `children`                                                |
| Vue, Svelte, Solid and Angular                  | `toast.close` is `Toaster`'s `closeLabel` (`kui-toast-toaster` on Angular): the toaster draws each toast's close button                                                       |
| Vue, Svelte, Solid and Angular                  | `command.list` is `CommandList`'s `aria-label` (`kuiCommandList`'s on Angular)                                                                                                |
| Angular                                         | A part is named by its selector (`kuiDialogContent`) and a prop is an input; the combobox's clear button is drawn by `kuiComboboxInput` and named by its `clearLabel`         |
| Kirana Primitives, and Angular on NG Primitives | `toast.label` is `Toaster`'s `label` (an input on Angular), the name of the region that holds the toasts; on the other bases the headless library names it itself, in English |

The calendar the registry draws itself writes these: on Kirana Primitives on every framework, and
on every base of Vue, Svelte, Solid and Angular. Each is a function in `Calendar`'s `labels`, as
react-day-picker takes them.

| Key                         | Default                        | Part and prop                               |
| --------------------------- | ------------------------------ | ------------------------------------------- |
| `calendar.navigation`       | `"Navigation bar"`             | `Calendar`'s `labels.labelNav`              |
| `calendar.previousMonth`    | `"Go to the Previous Month"`   | `Calendar`'s `labels.labelPrevious`         |
| `calendar.nextMonth`        | `"Go to the Next Month"`       | `Calendar`'s `labels.labelNext`             |
| `calendar.monthDropdown`    | `"Choose the Month"`           | `Calendar`'s `labels.labelMonthDropdown`    |
| `calendar.yearDropdown`     | `"Choose the Year"`            | `Calendar`'s `labels.labelYearDropdown`     |
| `calendar.weekNumberHeader` | `"Week Number"`                | `Calendar`'s `labels.labelWeekNumberHeader` |
| `calendar.weekNumber`       | `` (week) => `Week ${week}` `` | `Calendar`'s `labels.labelWeekNumber`       |

A week's number is named on Kirana Primitives and on Angular; the other calendars of Vue, Svelte and
Solid leave it unnamed, and do not read `labelWeekNumber`.

The questionnaire's progress and errors are written by the logic Vue, Svelte, Solid and Angular
share, which reads these on every base of theirs. A part's own content wins over them, and so do the
progress's own `aria-label` and `aria-valuetext`.

| Key                           | Default                                                     | Part and prop                                              |
| ----------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------- |
| `questionnaire.progressLabel` | `"Questionnaire progress"`                                  | `QuestionnaireProgress`'s `aria-label`                     |
| `questionnaire.progress`      | `` (current, total) => `Question ${current} of ${total}` `` | `QuestionnaireProgress`'s content and its `aria-valuetext` |
| `questionnaire.requiredError` | `"Choose an answer to continue."`                           | `QuestionnaireError`'s content, on a required item         |
| `questionnaire.optionalError` | `"Choose an answer or skip this question."`                 | `QuestionnaireError`'s content, on an optional item        |

React's questionnaire is shadcn/ui's own package, which writes these in English and does not read
the labels: give `QuestionnaireProgress` its `aria-label`, `aria-valuetext` and `children`, and
`QuestionnaireError` its `children`.

The components on Kirana Primitives alone write these. Where a word names one of many (a file, a
tag, a star), it is the root's `labels`, which the primitive calls for each one: a page may give the
root its own `labels`, whose entries win over the provider's, and a part's own `label` or
`aria-label` wins over both (`FileUploadItemRemove`'s `label`).

| Key                      | Default                                            | Part and prop                                                   |
| ------------------------ | -------------------------------------------------- | --------------------------------------------------------------- |
| `colorPicker.content`    | `"Colour picker"`                                  | `ColorPickerContent`'s `aria-label`                             |
| `colorPicker.area`       | `"Colour"`                                         | `ColorPickerAreaThumb`'s `aria-label`                           |
| `colorPicker.areaThumb`  | `"2D slider"`                                      | `ColorPickerAreaThumb`'s `aria-roledescription`                 |
| `colorPicker.hue`        | `"Hue"`                                            | The hue slider's thumb, and `ColorPickerInput`'s `aria-label`   |
| `colorPicker.alpha`      | `"Alpha"`                                          | The alpha slider's thumb, and `ColorPickerInput`'s `aria-label` |
| `colorPicker.hex`        | `"Hex"`                                            | `ColorPickerInput`'s `aria-label`, `channel="hex"`              |
| `colorPicker.red`        | `"Red"`                                            | `ColorPickerInput`'s `aria-label`, `channel="red"`              |
| `colorPicker.green`      | `"Green"`                                          | `ColorPickerInput`'s `aria-label`, `channel="green"`            |
| `colorPicker.blue`       | `"Blue"`                                           | `ColorPickerInput`'s `aria-label`, `channel="blue"`             |
| `colorPicker.saturation` | `"Saturation"`                                     | `ColorPickerInput`'s `aria-label`, `channel="saturation"`       |
| `colorPicker.lightness`  | `"Lightness"`                                      | `ColorPickerInput`'s `aria-label`, `channel="lightness"`        |
| `colorPicker.eyeDropper` | `"Pick a colour from the screen"`                  | `ColorPickerEyeDropper`'s `label`                               |
| `colorPicker.format`     | `"Change the format"`                              | `ColorPickerFormatTrigger`'s `label`                            |
| `copyButton.copy`        | `"Copy"`                                           | `CopyButton`'s `copyLabel`                                      |
| `copyButton.copied`      | `"Copied"`                                         | `CopyButton`'s `copiedLabel`                                    |
| `editable.edit`          | `"Edit"`                                           | `EditableEditTrigger`'s `label`                                 |
| `editable.save`          | `"Save"`                                           | `EditableSubmitTrigger`'s `label`                               |
| `editable.cancel`        | `"Cancel"`                                         | `EditableCancelTrigger`'s `label`                               |
| `fileUpload.remove`      | `` (file) => `Remove ${file}` ``                   | `FileUpload`'s `labels.remove`                                  |
| `fileUpload.clear`       | `"Remove all"`                                     | `FileUploadClear`'s `label`                                     |
| `rating.item`            | `` (value, count) => `${value} of ${count}` ``     | `Rating`'s `labels.item`, each star's name                      |
| `tagsInput.remove`       | `` (tag) => `Remove ${tag}` ``                     | `TagsInput`'s `labels.remove`                                   |
| `tagsInput.edit`         | `` (tag) => `Edit ${tag}` ``                       | `TagsInput`'s `labels.edit`, the input a tag is edited in       |
| `tagsInput.clear`        | `"Remove all"`                                     | `TagsInputClear`'s `label`                                      |
| `tour.previous`          | `"Back"`                                           | `TourPrevious`'s `children`                                     |
| `tour.next`              | `"Next"`                                           | `TourNext`'s `children`                                         |
| `tour.done`              | `"Done"`                                           | `TourNext`'s `children` on the last step                        |
| `tour.close`             | `"Close"`                                          | `TourClose`'s `label`                                           |
| `tour.progress`          | `` (current, total) => `${current} of ${total}` `` | `TourProgress`'s `children`                                     |

On React, Calendar on Base UI and UI SDK is react-day-picker's, which writes its own words: give it
a `locale` from `react-day-picker/locale`, which carries them translated, or its `labels`. React
Aria's calendar takes its words from the locale of its `I18nProvider`.

A few words are not in the labels and stay in English: the toasts' region's name, which the headless
library writes on every base but Kirana Primitives and Angular's NG Primitives, and React's
questionnaire's progress and errors.
