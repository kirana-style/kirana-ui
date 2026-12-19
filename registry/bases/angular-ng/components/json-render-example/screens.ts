/**
 * Every component of json-render's catalog, on six screens a model could have written: layout and
 * text, feedback, overlays, a form, actions, and data.
 */
import type { Spec } from "@json-render/core"

export const LAYOUT: Spec = {
  root: "card",
  elements: {
    card: {
      type: "Card",
      props: {
        title: "Quarterly review",
        description: "Revenue grew in every region.",
        maxWidth: "lg",
      },
      children: ["lead", "separator", "regions", "owner"],
    },
    lead: {
      type: "Heading",
      props: { text: "Regions", level: "h3" },
    },
    separator: { type: "Separator", props: {} },
    regions: {
      type: "Grid",
      props: { columns: 3, gap: "md" },
      children: ["north", "south", "west"],
    },
    north: {
      type: "Stack",
      props: { gap: "sm" },
      children: ["north-label", "north-value"],
    },
    "north-label": { type: "Text", props: { text: "North", variant: "muted" } },
    "north-value": { type: "Heading", props: { text: "$1.2M", level: "h4" } },
    south: {
      type: "Stack",
      props: { gap: "sm" },
      children: ["south-label", "south-value"],
    },
    "south-label": { type: "Text", props: { text: "South", variant: "muted" } },
    "south-value": { type: "Heading", props: { text: "$0.9M", level: "h4" } },
    west: {
      type: "Stack",
      props: { gap: "sm" },
      children: ["west-label", "west-value"],
    },
    "west-label": { type: "Text", props: { text: "West", variant: "muted" } },
    "west-value": { type: "Heading", props: { text: "$1.4M", level: "h4" } },
    owner: {
      type: "Stack",
      props: { direction: "horizontal", gap: "sm" },
      children: ["avatar", "name", "role", "version", "logo"],
    },
    avatar: { type: "Avatar", props: { name: "Ada Lovelace", size: "sm" } },
    name: { type: "Text", props: { text: "Ada Lovelace" } },
    role: { type: "Badge", props: { text: "Owner", variant: "secondary" } },
    version: { type: "Text", props: { text: "v2.4.0", variant: "code" } },
    logo: { type: "Image", props: { alt: "Logo", width: 48, height: 32 } },
  },
}

export const FEEDBACK: Spec = {
  root: "feedback",
  elements: {
    feedback: {
      type: "Stack",
      props: { gap: "md" },
      children: [
        "info",
        "success",
        "warning",
        "error",
        "storage",
        "loading",
        "syncing",
      ],
    },
    info: {
      type: "Alert",
      props: {
        title: "Heads up",
        message: "A new version is out.",
        type: "info",
      },
    },
    success: {
      type: "Alert",
      props: {
        title: "Saved",
        message: "Your changes are live.",
        type: "success",
      },
    },
    warning: {
      type: "Alert",
      props: {
        title: "Almost full",
        message: "You have used 90% of your storage.",
        type: "warning",
      },
    },
    error: {
      type: "Alert",
      props: {
        title: "Payment failed",
        message: "Check your card's details.",
        type: "error",
      },
    },
    storage: {
      type: "Progress",
      props: { value: 64, label: "Storage used" },
    },
    loading: {
      type: "Stack",
      props: { direction: "horizontal", gap: "md" },
      children: ["picture", "lines"],
    },
    picture: {
      type: "Skeleton",
      props: { width: "2.5rem", height: "2.5rem", rounded: true },
    },
    lines: {
      type: "Stack",
      props: { gap: "sm" },
      children: ["line-1", "line-2"],
    },
    "line-1": { type: "Skeleton", props: { width: "12rem" } },
    "line-2": { type: "Skeleton", props: { width: "8rem" } },
    syncing: { type: "Spinner", props: { size: "sm", label: "Syncing" } },
  },
}

export const OVERLAYS: Spec = {
  root: "overlays",
  state: {
    sort: "newest",
    dialog: false,
    drawer: false,
    filters: { open: true },
  },
  elements: {
    overlays: {
      type: "Stack",
      props: { gap: "md" },
      children: ["row", "shipping", "faq", "delete", "filters"],
    },
    row: {
      type: "Stack",
      props: { direction: "horizontal", gap: "sm" },
      children: ["hint", "details", "sort", "open-dialog", "open-drawer"],
    },
    hint: {
      type: "Tooltip",
      props: { text: "Hover me", content: "A tooltip" },
    },
    details: {
      type: "Popover",
      props: { trigger: "Details", content: "A popover's content." },
    },
    sort: {
      type: "DropdownMenu",
      props: {
        label: "Sort by",
        items: [
          { label: "Newest", value: "newest" },
          { label: "Oldest", value: "oldest" },
        ],
        value: { $bindState: "/sort" },
      },
    },
    "open-dialog": {
      type: "Button",
      props: { label: "Open dialog", variant: "secondary" },
      on: {
        press: {
          action: "setState",
          params: { statePath: "/dialog", value: true },
        },
      },
    },
    "open-drawer": {
      type: "Button",
      props: { label: "Open drawer", variant: "secondary" },
      on: {
        press: {
          action: "setState",
          params: { statePath: "/drawer", value: true },
        },
      },
    },
    shipping: {
      type: "Collapsible",
      props: { title: "Shipping details" },
      children: ["address"],
    },
    address: {
      type: "Text",
      props: { text: "100 Market St, San Francisco", variant: "muted" },
    },
    faq: {
      type: "Accordion",
      props: {
        items: [
          { title: "Is it free?", content: "Starter is, for one person." },
          { title: "Can I cancel?", content: "At any time, from Settings." },
        ],
      },
    },
    delete: {
      type: "Dialog",
      props: {
        title: "Delete project",
        description: "This cannot be undone.",
        openPath: "/dialog",
      },
      children: ["dialog-actions"],
    },
    "dialog-actions": {
      type: "Stack",
      props: { direction: "horizontal", gap: "sm", justify: "end" },
      children: ["cancel", "confirm"],
    },
    cancel: {
      type: "Button",
      props: { label: "Cancel", variant: "secondary" },
      on: {
        press: {
          action: "setState",
          params: { statePath: "/dialog", value: false },
        },
      },
    },
    confirm: {
      type: "Button",
      props: { label: "Delete", variant: "danger" },
      on: {
        press: {
          action: "setState",
          params: { statePath: "/dialog", value: false },
        },
      },
    },
    filters: {
      type: "Drawer",
      props: {
        title: "Filters",
        description: "Narrow the list.",
        openPath: "/drawer",
      },
      children: ["only-open"],
    },
    "only-open": {
      type: "Switch",
      props: {
        label: "Only open issues",
        name: "open",
        checked: { $bindState: "/filters/open" },
      },
    },
  },
}

export const FORM: Spec = {
  root: "profile",
  state: {
    profile: {
      name: "",
      bio: "",
      country: "",
      plan: "Starter",
      terms: false,
      public: true,
      volume: 40,
    },
  },
  elements: {
    profile: {
      type: "Card",
      props: { title: "Profile", maxWidth: "lg" },
      children: ["name", "bio", "country", "plan", "terms", "public", "volume"],
    },
    name: {
      type: "Input",
      props: {
        label: "Name",
        name: "name",
        placeholder: "Ada",
        value: { $bindState: "/profile/name" },
      },
    },
    bio: {
      type: "Textarea",
      props: {
        label: "Bio",
        name: "bio",
        rows: 3,
        value: { $bindState: "/profile/bio" },
      },
    },
    country: {
      type: "Select",
      props: {
        label: "Country",
        name: "country",
        options: ["Indonesia", "Japan", "Kenya", "Peru"],
        value: { $bindState: "/profile/country" },
      },
    },
    plan: {
      type: "Radio",
      props: {
        label: "Plan",
        name: "plan",
        options: ["Starter", "Team"],
        value: { $bindState: "/profile/plan" },
      },
    },
    terms: {
      type: "Checkbox",
      props: {
        label: "Accept the terms",
        name: "terms",
        checked: { $bindState: "/profile/terms" },
      },
    },
    public: {
      type: "Switch",
      props: {
        label: "Public profile",
        name: "public",
        checked: { $bindState: "/profile/public" },
      },
    },
    volume: {
      type: "Slider",
      props: {
        label: "Volume",
        min: 0,
        max: 100,
        step: 5,
        value: { $bindState: "/profile/volume" },
      },
    },
  },
}

export const ACTIONS: Spec = {
  root: "actions",
  state: { bold: false, range: "week", letters: "a", view: "list", page: 5 },
  elements: {
    actions: {
      type: "Stack",
      props: { gap: "md" },
      children: ["buttons", "docs", "toggles", "view", "pages"],
    },
    buttons: {
      type: "Stack",
      props: { direction: "horizontal", gap: "sm" },
      children: ["primary", "secondary", "danger", "disabled"],
    },
    primary: {
      type: "Button",
      props: { label: "Primary", variant: "primary" },
    },
    secondary: {
      type: "Button",
      props: { label: "Secondary", variant: "secondary" },
    },
    danger: { type: "Button", props: { label: "Danger", variant: "danger" } },
    disabled: { type: "Button", props: { label: "Disabled", disabled: true } },
    docs: {
      type: "Link",
      props: { label: "Read the docs", href: "#docs" },
      on: {
        press: {
          action: "setState",
          params: { statePath: "/docs", value: true },
          preventDefault: true,
        },
      },
    },
    toggles: {
      type: "Stack",
      props: { direction: "horizontal", gap: "sm" },
      children: ["bold", "range", "letters"],
    },
    bold: {
      type: "Toggle",
      props: {
        label: "Bold",
        variant: "outline",
        pressed: { $bindState: "/bold" },
      },
    },
    range: {
      type: "ToggleGroup",
      props: {
        items: [
          { label: "Day", value: "day" },
          { label: "Week", value: "week" },
        ],
        value: { $bindState: "/range" },
      },
    },
    letters: {
      type: "ToggleGroup",
      props: {
        type: "multiple",
        items: [
          { label: "A", value: "a" },
          { label: "B", value: "b" },
          { label: "C", value: "c" },
        ],
        value: { $bindState: "/letters" },
      },
    },
    view: {
      type: "ButtonGroup",
      props: {
        buttons: [
          { label: "List", value: "list" },
          { label: "Grid", value: "grid" },
        ],
        selected: { $bindState: "/view" },
      },
    },
    pages: {
      type: "Pagination",
      props: { totalPages: 12, page: { $bindState: "/page" } },
    },
  },
}

export const DATA: Spec = {
  root: "data",
  state: { tab: "members" },
  elements: {
    data: {
      type: "Stack",
      props: { gap: "md" },
      children: ["tabs", "steps"],
    },
    tabs: {
      type: "Tabs",
      props: {
        tabs: [
          { label: "Members", value: "members" },
          { label: "Invites", value: "invites" },
        ],
        value: { $bindState: "/tab" },
      },
      children: ["members", "invites"],
    },
    members: {
      type: "Table",
      props: {
        columns: ["Name", "Role"],
        rows: [
          ["Ada", "Owner"],
          ["Alan", "Member"],
        ],
        caption: "Two members.",
      },
      visible: { $state: "/tab", eq: "members" },
    },
    invites: {
      type: "Text",
      props: { text: "No invites waiting.", variant: "muted" },
      visible: { $state: "/tab", eq: "invites" },
    },
    steps: {
      type: "Carousel",
      props: {
        items: [
          { title: "Plan", description: "Agree on what to build." },
          { title: "Build", description: "Compose it from the catalog." },
          { title: "Ship", description: "Stream it to the reader." },
        ],
      },
    },
  },
}
