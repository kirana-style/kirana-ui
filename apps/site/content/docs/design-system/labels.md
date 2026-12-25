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
pagination's links, a questionnaire's "Skip" and "Submit". They are in English, in shadcn/ui's
words.

Each one is a prop of the part that writes it, so a page can change one where it uses the part:

```tsx
<DialogContent closeLabel="Fermer">…</DialogContent>
<PaginationPrevious href="#" text="Précédent" label="Page précédente" />
<Spinner label="Chargement" />
```

## The provider

To translate them all at once, wrap the app in `LabelsProvider`, from the `labels` item, which
every component that writes a word installs with it. Give it the strings you translate; the others
stay as they are.

```tsx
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

A part reads its own prop first, then the nearest provider, then the English default. A provider
inside another changes only the strings it names, so a page in another language can wrap itself in
one of its own.

The strings are `LABELS` in `@/lib/kirana/labels`, one object keyed by component and then by
string; `LabelOverrides` is the type of what the provider takes. A string that names something the
part knows only as it draws is a function of it: `fileUpload.remove` is given the file's name,
`tour.progress` the step and the number of steps.

The provider is React's for now. On Vue, Svelte, Solid and Angular the components write the
English words.

## The strings

| Key                             | Default                          | Part and prop                                              |
| ------------------------------- | -------------------------------- | ---------------------------------------------------------- |
| `breadcrumb.label`              | `"breadcrumb"`                   | `Breadcrumb`'s `label`, the navigation landmark's name     |
| `breadcrumb.more`               | `"More"`                         | `BreadcrumbEllipsis`'s `label`                             |
| `carousel.carousel`             | `"carousel"`                     | `Carousel`'s `aria-roledescription`                        |
| `carousel.slide`                | `"slide"`                        | `CarouselItem`'s `aria-roledescription`                    |
| `carousel.previous`             | `"Previous slide"`               | `CarouselPrevious`'s `label`                               |
| `carousel.next`                 | `"Next slide"`                   | `CarouselNext`'s `label`                                   |
| `codeBlock.copy`                | `"Copy"`                         | `CodeBlockCopyButton`'s `copyLabel`                        |
| `codeBlock.copied`              | `"Copied"`                       | `CodeBlockCopyButton`'s `copiedLabel`                      |
| `combobox.clear`                | `"Clear"`                        | `ComboboxClear`'s `label`                                  |
| `dialog.close`                  | `"Close"`                        | `DialogContent`'s and `DialogFooter`'s `closeLabel`        |
| `jsonRender.carousel`           | `"Cards"`                        | Generative UI's `Carousel`, its name                       |
| `jsonRender.selectPlaceholder`  | `"Select…"`                      | Generative UI's `Select`, when its spec has no placeholder |
| `messageScroller.scrollToEnd`   | `"Scroll to end"`                | `MessageScrollerButton`'s `label`, `direction="end"`       |
| `messageScroller.scrollToStart` | `"Scroll to start"`              | `MessageScrollerButton`'s `label`, `direction="start"`     |
| `pagination.label`              | `"pagination"`                   | `Pagination`'s `label`, the navigation landmark's name     |
| `pagination.previous`           | `"Previous"`                     | `PaginationPrevious`'s `text`                              |
| `pagination.previousLabel`      | `"Go to previous page"`          | `PaginationPrevious`'s `label`                             |
| `pagination.next`               | `"Next"`                         | `PaginationNext`'s `text`                                  |
| `pagination.nextLabel`          | `"Go to next page"`              | `PaginationNext`'s `label`                                 |
| `pagination.more`               | `"More pages"`                   | `PaginationEllipsis`'s `label`                             |
| `questionnaire.previous`        | `"Previous"`                     | `QuestionnairePrevious`'s `children`                       |
| `questionnaire.skip`            | `"Skip"`                         | `QuestionnaireSkip`'s `children`                           |
| `questionnaire.next`            | `"Next"`                         | `QuestionnaireNext`'s `children`                           |
| `questionnaire.submit`          | `"Submit"`                       | `QuestionnaireSubmit`'s `children`                         |
| `sheet.close`                   | `"Close"`                        | `SheetContent`'s `closeLabel`                              |
| `sidebar.mobileTitle`           | `"Sidebar"`                      | `Sidebar`'s `mobileTitle`, the sheet's on a narrow screen  |
| `sidebar.mobileDescription`     | `"Displays the mobile sidebar."` | `Sidebar`'s `mobileDescription`                            |
| `sidebar.toggle`                | `"Toggle Sidebar"`               | `SidebarTrigger`'s and `SidebarRail`'s `label`             |
| `spinner.label`                 | `"Loading"`                      | `Spinner`'s `label`                                        |
| `toast.close`                   | `"Close toast"`                  | `ToastClose`'s `label`                                     |

On React Aria, the dialog's `closeLabel` is on `Dialog`, the part that holds its close button
there.

The components on Kirana Primitives alone write these:

| Key                         | Default                                            | Part and prop                                                   |
| --------------------------- | -------------------------------------------------- | --------------------------------------------------------------- |
| `calendar.navigation`       | `"Navigation bar"`                                 | `Calendar`'s `labels.labelNav`                                  |
| `calendar.previousMonth`    | `"Go to the Previous Month"`                       | `Calendar`'s `labels.labelPrevious`                             |
| `calendar.nextMonth`        | `"Go to the Next Month"`                           | `Calendar`'s `labels.labelNext`                                 |
| `calendar.monthDropdown`    | `"Choose the Month"`                               | `Calendar`'s `labels.labelMonthDropdown`                        |
| `calendar.yearDropdown`     | `"Choose the Year"`                                | `Calendar`'s `labels.labelYearDropdown`                         |
| `calendar.weekNumberHeader` | `"Week Number"`                                    | `Calendar`'s `labels.labelWeekNumberHeader`                     |
| `calendar.weekNumber`       | `` (week) => `Week ${week}` ``                     | `Calendar`'s `labels.labelWeekNumber`                           |
| `colorPicker.content`       | `"Colour picker"`                                  | `ColorPickerContent`'s `aria-label`                             |
| `colorPicker.area`          | `"Colour"`                                         | `ColorPickerAreaThumb`'s `aria-label`                           |
| `colorPicker.hue`           | `"Hue"`                                            | The hue slider's thumb, and `ColorPickerInput`'s `aria-label`   |
| `colorPicker.alpha`         | `"Alpha"`                                          | The alpha slider's thumb, and `ColorPickerInput`'s `aria-label` |
| `colorPicker.hex`           | `"Hex"`                                            | `ColorPickerInput`'s `aria-label`, `channel="hex"`              |
| `colorPicker.red`           | `"Red"`                                            | `ColorPickerInput`'s `aria-label`, `channel="red"`              |
| `colorPicker.green`         | `"Green"`                                          | `ColorPickerInput`'s `aria-label`, `channel="green"`            |
| `colorPicker.blue`          | `"Blue"`                                           | `ColorPickerInput`'s `aria-label`, `channel="blue"`             |
| `colorPicker.saturation`    | `"Saturation"`                                     | `ColorPickerInput`'s `aria-label`, `channel="saturation"`       |
| `colorPicker.lightness`     | `"Lightness"`                                      | `ColorPickerInput`'s `aria-label`, `channel="lightness"`        |
| `colorPicker.eyeDropper`    | `"Pick a colour from the screen"`                  | `ColorPickerEyeDropper`'s `label`                               |
| `colorPicker.format`        | `"Change the format"`                              | `ColorPickerFormatTrigger`'s `label`                            |
| `copyButton.copy`           | `"Copy"`                                           | `CopyButton`'s `copyLabel`                                      |
| `copyButton.copied`         | `"Copied"`                                         | `CopyButton`'s `copiedLabel`                                    |
| `editable.edit`             | `"Edit"`                                           | `EditableEditTrigger`'s `label`                                 |
| `editable.save`             | `"Save"`                                           | `EditableSubmitTrigger`'s `label`                               |
| `editable.cancel`           | `"Cancel"`                                         | `EditableCancelTrigger`'s `label`                               |
| `fileUpload.remove`         | `` (file) => `Remove ${file}` ``                   | `FileUploadItemRemove`'s `label`                                |
| `fileUpload.clear`          | `"Remove all"`                                     | `FileUploadClear`'s `label`                                     |
| `tagsInput.clear`           | `"Remove all"`                                     | `TagsInputClear`'s `label`                                      |
| `tour.previous`             | `"Back"`                                           | `TourPrevious`'s `children`                                     |
| `tour.next`                 | `"Next"`                                           | `TourNext`'s `children`                                         |
| `tour.done`                 | `"Done"`                                           | `TourNext`'s `children` on the last step                        |
| `tour.close`                | `"Close"`                                          | `TourClose`'s `label`                                           |
| `tour.progress`             | `` (current, total) => `${current} of ${total}` `` | `TourProgress`'s `children`                                     |

Calendar on Base UI and UI SDK is react-day-picker's, which writes its own words: give it a
`locale` from `react-day-picker/locale`, which carries them translated, or its `labels`. React
Aria's calendar takes its words from the locale of its `I18nProvider`.
