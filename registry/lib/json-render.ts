/**
 * The components a model may compose an interface from, for json-render (`@json-render/core`): the
 * same names, props, slots and events as json-render's shadcn/ui catalog (`@json-render/shadcn`,
 * Apache-2.0), so a prompt or an agent written for that catalog draws with Kirana UI's components,
 * in the project's own design. Its `className` props are left out: nothing here is styled by class
 * names.
 *
 * Plain data and zod, for every framework: each one's `ui/json-render` gives the catalog its
 * schema (`defineCatalog(schema, { components, actions })`) and implements every component with
 * the project's own. The actions are json-render's built-in ones (`setState`, `pushState`,
 * `removeState`, `validateForm`); an app adds its own to its catalog.
 */
import { z } from "zod"

/** A field's checks (`required`, `email`, `minLength` …), json-render's validation functions. */
const checks = z
  .array(
    z.object({
      type: z.string(),
      message: z.string(),
      args: z.record(z.string(), z.unknown()).optional(),
    })
  )
  .nullable()

/** When a field runs its checks. */
const validateOn = z.enum(["change", "blur", "submit"]).nullable()

/** A label and the value it stands for: a tab, a menu item, a toggle. */
const option = z.object({ label: z.string(), value: z.string() })

export const components = {
  // Layout
  Card: {
    props: z.object({
      title: z.string().nullable(),
      description: z.string().nullable(),
      maxWidth: z.enum(["sm", "md", "lg", "full"]).nullable(),
      centered: z.boolean().nullable(),
    }),
    slots: ["default"],
    description:
      "A card holding a section's content: a form, a summary, a result. Not for a page's heading.",
    example: { title: "Overview", description: "Your account summary" },
  },
  Stack: {
    props: z.object({
      direction: z.enum(["horizontal", "vertical"]).nullable(),
      gap: z.enum(["none", "sm", "md", "lg", "xl"]).nullable(),
      align: z.enum(["start", "center", "end", "stretch"]).nullable(),
      justify: z
        .enum(["start", "center", "end", "between", "around"])
        .nullable(),
    }),
    slots: ["default"],
    description:
      "Lays its children out in a row (horizontal, wrapping) or a column (vertical, the default).",
    example: { direction: "vertical", gap: "md" },
  },
  Grid: {
    props: z.object({
      columns: z.number().nullable(),
      gap: z.enum(["sm", "md", "lg", "xl"]).nullable(),
    }),
    slots: ["default"],
    description: "A grid of 1 to 6 equal columns.",
    example: { columns: 3, gap: "md" },
  },
  Separator: {
    props: z.object({
      orientation: z.enum(["horizontal", "vertical"]).nullable(),
    }),
    description: "A line between sections.",
  },
  Tabs: {
    props: z.object({
      tabs: z.array(option),
      defaultValue: z.string().nullable(),
      value: z.string().nullable(),
    }),
    slots: ["default"],
    events: ["change"],
    description:
      'Tabs above its children. Bind value with { "$bindState": "/path" } and show each child only for its tab with visible: { "$state": "/path", "eq": "<value>" }.',
  },
  Accordion: {
    props: z.object({
      items: z.array(z.object({ title: z.string(), content: z.string() })),
      type: z.enum(["single", "multiple"]).nullable(),
    }),
    description:
      "Sections that open and close, as [{ title, content }]. One open at a time (single, the default) or several (multiple).",
  },
  Collapsible: {
    props: z.object({
      title: z.string(),
      defaultOpen: z.boolean().nullable(),
    }),
    slots: ["default"],
    description:
      "A section its title opens and closes; its children are inside.",
  },
  Dialog: {
    props: z.object({
      title: z.string(),
      description: z.string().nullable(),
      openPath: z.string(),
    }),
    slots: ["default"],
    description:
      "A modal dialog, open while the boolean at openPath is true. Open it with the setState action.",
  },
  Drawer: {
    props: z.object({
      title: z.string(),
      description: z.string().nullable(),
      openPath: z.string(),
    }),
    slots: ["default"],
    description:
      "A panel from the bottom edge, open while the boolean at openPath is true. Open it with the setState action.",
  },
  Carousel: {
    props: z.object({
      items: z.array(
        z.object({
          title: z.string().nullable(),
          description: z.string().nullable(),
        })
      ),
    }),
    description:
      "A row of cards that scrolls sideways, with previous and next buttons.",
  },

  // Data display
  Table: {
    props: z.object({
      columns: z.array(z.string()),
      rows: z.array(z.array(z.string())),
      caption: z.string().nullable(),
    }),
    description:
      'A table: columns are the headings, rows a list of rows of cell texts, [["Alice", "Admin"], ["Bob", "User"]].',
    example: {
      columns: ["Name", "Role"],
      rows: [
        ["Alice", "Admin"],
        ["Bob", "User"],
      ],
    },
  },
  Heading: {
    props: z.object({
      text: z.string(),
      level: z.enum(["h1", "h2", "h3", "h4"]).nullable(),
    }),
    description: "A heading, h1 to h4 (h2 by default).",
    example: { text: "Welcome", level: "h1" },
  },
  Text: {
    props: z.object({
      text: z.string(),
      variant: z.enum(["body", "caption", "muted", "lead", "code"]).nullable(),
    }),
    description: "A paragraph.",
    example: { text: "Hello, world!" },
  },
  Image: {
    props: z.object({
      src: z.string().nullable(),
      alt: z.string(),
      width: z.number().nullable(),
      height: z.number().nullable(),
    }),
    description:
      "An image, or a placeholder with its alt text while it has no src.",
  },
  Avatar: {
    props: z.object({
      src: z.string().nullable(),
      name: z.string(),
      size: z.enum(["sm", "md", "lg"]).nullable(),
    }),
    description: "A person's picture, or their initials without one.",
    example: { name: "Jane Doe", size: "md" },
  },
  Badge: {
    props: z.object({
      text: z.string(),
      variant: z
        .enum(["default", "secondary", "destructive", "outline"])
        .nullable(),
    }),
    description: "A short status label.",
    example: { text: "Active", variant: "default" },
  },
  Alert: {
    props: z.object({
      title: z.string(),
      message: z.string().nullable(),
      type: z.enum(["info", "success", "warning", "error"]).nullable(),
    }),
    description: "A message that stands out from the page.",
    example: {
      title: "Note",
      message: "Your changes have been saved.",
      type: "success",
    },
  },
  Progress: {
    props: z.object({
      value: z.number(),
      max: z.number().nullable(),
      label: z.string().nullable(),
    }),
    description: "A progress bar, value out of max (100 by default).",
    example: { value: 65, max: 100, label: "Upload progress" },
  },
  Skeleton: {
    props: z.object({
      width: z.string().nullable(),
      height: z.string().nullable(),
      rounded: z.boolean().nullable(),
    }),
    description: "A placeholder shaped like the content that is loading.",
  },
  Spinner: {
    props: z.object({
      size: z.enum(["sm", "md", "lg"]).nullable(),
      label: z.string().nullable(),
    }),
    description: "A spinning loading indicator.",
  },
  Tooltip: {
    props: z.object({
      content: z.string(),
      text: z.string(),
    }),
    description: "Text that shows content in a tooltip on hover or focus.",
  },
  Popover: {
    props: z.object({
      trigger: z.string(),
      content: z.string(),
    }),
    description: "A button that opens a popover holding content.",
  },

  // Form inputs
  Input: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      type: z.enum(["text", "email", "password", "number"]).nullable(),
      placeholder: z.string().nullable(),
      value: z.string().nullable(),
      checks,
      validateOn,
    }),
    events: ["submit", "focus", "blur"],
    description:
      'A text field. Bind value with { "$bindState": "/path" }. checks validate it (required, email, minLength …); validateOn says when (blur by default).',
    example: {
      label: "Email",
      name: "email",
      type: "email",
      placeholder: "you@example.com",
    },
  },
  Textarea: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      placeholder: z.string().nullable(),
      rows: z.number().nullable(),
      value: z.string().nullable(),
      checks,
      validateOn,
    }),
    description:
      'A text field of several lines. Bind value with { "$bindState": "/path" }; checks and validateOn as Input (blur by default).',
  },
  Select: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      options: z.array(z.string()),
      placeholder: z.string().nullable(),
      value: z.string().nullable(),
      checks,
      validateOn,
    }),
    events: ["change"],
    description:
      'A choice from a list that opens. Bind value with { "$bindState": "/path" }; checks and validateOn as Input (change by default).',
  },
  Checkbox: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      checked: z.boolean().nullable(),
      checks,
      validateOn,
    }),
    events: ["change"],
    description:
      'A checkbox with its label. Bind checked with { "$bindState": "/path" }; checks and validateOn as Input (change by default).',
  },
  Radio: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      options: z.array(z.string()),
      value: z.string().nullable(),
      checks,
      validateOn,
    }),
    events: ["change"],
    description:
      'One choice from a few, all shown. Bind value with { "$bindState": "/path" }; checks and validateOn as Input (change by default).',
  },
  Switch: {
    props: z.object({
      label: z.string(),
      name: z.string(),
      checked: z.boolean().nullable(),
      checks,
      validateOn,
    }),
    events: ["change"],
    description:
      'A switch with its label. Bind checked with { "$bindState": "/path" }; checks and validateOn as Input (change by default).',
  },
  Slider: {
    props: z.object({
      label: z.string().nullable(),
      min: z.number().nullable(),
      max: z.number().nullable(),
      step: z.number().nullable(),
      value: z.number().nullable(),
    }),
    events: ["change"],
    description:
      'A number chosen on a track. Bind value with { "$bindState": "/path" }.',
  },

  // Actions
  Button: {
    props: z.object({
      label: z.string(),
      variant: z.enum(["primary", "secondary", "danger"]).nullable(),
      disabled: z.boolean().nullable(),
    }),
    events: ["press"],
    description:
      "A button. Bind its press with on: { press: { action, params } }. One primary button per surface.",
    example: { label: "Submit", variant: "primary" },
  },
  Link: {
    props: z.object({
      label: z.string(),
      href: z.string(),
    }),
    events: ["press"],
    description:
      "A link. Bind its press with on: { press: … } to act instead of leaving.",
  },
  DropdownMenu: {
    props: z.object({
      label: z.string(),
      items: z.array(option),
      value: z.string().nullable(),
    }),
    events: ["select"],
    description:
      'A button that opens a menu of items. Bind value with { "$bindState": "/path" } to hold the item chosen.',
  },
  Toggle: {
    props: z.object({
      label: z.string(),
      pressed: z.boolean().nullable(),
      variant: z.enum(["default", "outline"]).nullable(),
    }),
    events: ["change"],
    description:
      'A button that stays pressed. Bind pressed with { "$bindState": "/path" }.',
  },
  ToggleGroup: {
    props: z.object({
      items: z.array(option),
      type: z.enum(["single", "multiple"]).nullable(),
      value: z.string().nullable(),
    }),
    events: ["change"],
    description:
      'Toggle buttons, one pressed (single, the default) or several (multiple, their values joined with commas). Bind value with { "$bindState": "/path" }.',
  },
  ButtonGroup: {
    props: z.object({
      buttons: z.array(option),
      selected: z.string().nullable(),
    }),
    events: ["change"],
    description:
      'Buttons joined into one control, one of them selected. Bind selected with { "$bindState": "/path" }.',
  },
  Pagination: {
    props: z.object({
      totalPages: z.number(),
      page: z.number().nullable(),
    }),
    events: ["change"],
    description:
      'Links to the pages of a list. Bind page with { "$bindState": "/path" } (it starts at 1).',
  },
}

/**
 * The name a Carousel's region is read by: json-render's catalog gives a carousel no title, and a
 * region needs a name.
 */
export const carouselLabel = "Cards"

/** The pages a pagination shows: the first, the last, the current and its neighbours, gaps elided. */
export function paginationRange(
  current: number,
  total: number
): (number | "ellipsis")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1)
  const pages: (number | "ellipsis")[] = [1]
  if (current > 3) pages.push("ellipsis")
  for (
    let page = Math.max(2, current - 1);
    page <= Math.min(total - 1, current + 1);
    page++
  )
    pages.push(page)
  if (current < total - 2) pages.push("ellipsis")
  pages.push(total)
  return pages
}

/** A name's initials, at most two: "Jane Doe" is "JD". */
export function initials(name: string): string {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "?"
  )
}
