/**
 * The words the components write themselves, in English: the names a screen reader announces for
 * an icon button or a landmark ("Close", "Toggle Sidebar", "pagination"), and the words a button
 * shows when it is given none ("Previous", "Submit"). One object for every framework, keyed by
 * component and then by string, each string upstream's wording where shadcn/ui has one.
 *
 * A part takes each string as a prop, which wins; without one it reads the nearest labels
 * provider (React's is `labels-provider.tsx`, each other framework's `<framework>/labels-provider`),
 * whose values are these unless a project gives its own. A string that names something the part
 * only knows when it draws (a file, a week) is a function of it.
 */
export const LABELS = {
  breadcrumb: {
    /** The breadcrumb's navigation landmark. */
    label: "breadcrumb",
    /** The ellipsis that stands for the pages left out. */
    more: "More",
  },
  /**
   * The calendar the registry draws itself, with its own navigation and dropdowns: every base's
   * but React's on react-day-picker, which takes the library's own `labels` and `locale`, and React
   * Aria's, which takes its words from the locale.
   */
  calendar: {
    navigation: "Navigation bar",
    previousMonth: "Go to the Previous Month",
    nextMonth: "Go to the Next Month",
    monthDropdown: "Choose the Month",
    yearDropdown: "Choose the Year",
    weekNumberHeader: "Week Number",
    weekNumber: (week: number) => `Week ${week}`,
  },
  carousel: {
    /** What the carousel's region is called (`aria-roledescription`). */
    carousel: "carousel",
    /** What each item is called (`aria-roledescription`). */
    slide: "slide",
    previous: "Previous slide",
    next: "Next slide",
  },
  codeBlock: {
    copy: "Copy",
    copied: "Copied",
  },
  colorPicker: {
    content: "Colour picker",
    area: "Colour",
    hue: "Hue",
    alpha: "Alpha",
    hex: "Hex",
    red: "Red",
    green: "Green",
    blue: "Blue",
    saturation: "Saturation",
    lightness: "Lightness",
    eyeDropper: "Pick a colour from the screen",
    format: "Change the format",
    /** What the area's thumb is called (`aria-roledescription`), on Kirana Primitives. */
    areaThumb: "2D slider",
  },
  combobox: {
    clear: "Clear",
  },
  command: {
    /** `CommandDialog`'s title and description, which a screen reader announces. */
    title: "Command Palette",
    description: "Search for a command to run...",
    /** The list's name, on every base but React Aria, which names it from its locale. */
    list: "Suggestions",
    /** The search field's name on React Aria, when it has no placeholder. */
    search: "Search",
  },
  copyButton: {
    copy: "Copy",
    copied: "Copied",
  },
  dialog: {
    close: "Close",
  },
  editable: {
    edit: "Edit",
    save: "Save",
    cancel: "Cancel",
  },
  fileUpload: {
    /** The name of a file's remove button, whatever the button shows. */
    remove: (file: string) => `Remove ${file}`,
    clear: "Remove all",
  },
  /** The generative UI catalog's components, where a spec leaves a name out. */
  jsonRender: {
    carousel: "Cards",
    selectPlaceholder: "Select…",
  },
  messageScroller: {
    /** The viewport's region, its name. */
    label: "Messages",
    scrollToStart: "Scroll to start",
    scrollToEnd: "Scroll to end",
  },
  pagination: {
    /** The pagination's navigation landmark. */
    label: "pagination",
    previous: "Previous",
    previousLabel: "Go to previous page",
    next: "Next",
    nextLabel: "Go to next page",
    more: "More pages",
  },
  /**
   * The navigation's words on every framework. The others are written by the questionnaire's logic
   * the registry shares (`questionnaire.ts`) on every framework but React, whose parts are
   * shadcn/ui's own package, which writes them in English.
   */
  questionnaire: {
    previous: "Previous",
    skip: "Skip",
    next: "Next",
    submit: "Submit",
    /** The progress bar's name. */
    progressLabel: "Questionnaire progress",
    /** What the progress bar shows and announces: the active item's place and the count. */
    progress: (current: number, total: number) =>
      `Question ${current} of ${total}`,
    /** A required item's error, shown once moving on from it unanswered was tried. */
    requiredError: "Choose an answer to continue.",
    /** An optional item's error, shown once moving on from it unanswered was tried. */
    optionalError: "Choose an answer or skip this question.",
  },
  rating: {
    /** Each item's name: its place and the count, "3 of 5". */
    item: (value: number, count: number) => `${value} of ${count}`,
  },
  sheet: {
    close: "Close",
  },
  sidebar: {
    /** The sheet the sidebar becomes on a narrow screen: its title and description. */
    mobileTitle: "Sidebar",
    mobileDescription: "Displays the mobile sidebar.",
    toggle: "Toggle Sidebar",
  },
  spinner: {
    label: "Loading",
  },
  tagsInput: {
    /** A tag's remove button. */
    remove: (tag: string) => `Remove ${tag}`,
    /** Where a tag is edited in place. */
    edit: (tag: string) => `Edit ${tag}`,
    clear: "Remove all",
  },
  toast: {
    close: "Close toast",
    /**
     * The toasts' region, its name, where the toaster names the region itself: on Kirana
     * Primitives and NG Primitives.
     */
    label: "Notifications",
  },
  tour: {
    previous: "Back",
    next: "Next",
    done: "Done",
    close: "Close",
    progress: (current: number, total: number) => `${current} of ${total}`,
  },
}

/** Every component's labels: a string, or a function of what the string names. */
export type Labels = typeof LABELS

/** A project's own labels: any component, any of its strings, the rest left as they are. */
export type LabelOverrides = {
  readonly [Component in keyof Labels]?: Partial<Labels[Component]>
}

/** `labels` with `overrides` over them, string by string; a string left `undefined` is kept. */
export function withLabels(labels: Labels, overrides: LabelOverrides): Labels {
  const merged: Record<string, Record<string, unknown>> = { ...labels }
  for (const [component, strings] of Object.entries(overrides)) {
    if (!strings) continue
    const own = { ...merged[component] }
    for (const [key, value] of Object.entries(strings))
      if (value !== undefined) own[key] = value
    merged[component] = own
  }
  return merged as Labels
}
