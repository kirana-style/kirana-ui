/**
 * What the model writes in this demo: two screens of json-render's catalog, each as JSON Patch lines
 * after the reply's prose (json-render's inline mode).
 */
import type { Spec } from "@json-render/core"

/** A sign-up form: bound fields, checks, and an alert once the form is valid. */
export const SIGNUP: Spec = {
  root: "signup",
  state: { form: { name: "", email: "", role: "", updates: true } },
  elements: {
    signup: {
      type: "Card",
      props: {
        title: "Join the beta",
        description: "We will write when your seat is ready.",
        maxWidth: "md",
      },
      children: ["name", "email", "role", "updates", "join", "joined"],
    },
    name: {
      type: "Input",
      props: {
        label: "Name",
        name: "name",
        placeholder: "Ada Lovelace",
        value: { $bindState: "/form/name" },
        checks: [{ type: "required", message: "Enter your name." }],
      },
    },
    email: {
      type: "Input",
      props: {
        label: "Email",
        name: "email",
        type: "email",
        placeholder: "ada@example.com",
        value: { $bindState: "/form/email" },
        checks: [
          { type: "required", message: "Enter your email." },
          { type: "email", message: "Enter an email address." },
        ],
      },
    },
    role: {
      type: "Select",
      props: {
        label: "Role",
        name: "role",
        options: ["Engineer", "Designer", "Product", "Other"],
        placeholder: "Choose one",
        value: { $bindState: "/form/role" },
      },
    },
    updates: {
      type: "Switch",
      props: {
        label: "Email me product updates",
        name: "updates",
        checked: { $bindState: "/form/updates" },
      },
    },
    join: {
      type: "Button",
      props: { label: "Join the beta", variant: "primary" },
      on: {
        press: { action: "validateForm", params: { statePath: "/result" } },
      },
    },
    joined: {
      type: "Alert",
      props: {
        title: { $template: "You are on the list, ${/form/name}." },
        message: {
          $template: "We will email ${/form/email} when your seat is ready.",
        },
        type: "success",
      },
      visible: { $state: "/result/valid" },
    },
  },
}

/** Two plans in tabs, each shown while its tab is chosen. */
export const PLANS: Spec = {
  root: "plans",
  state: { plan: "team" },
  elements: {
    plans: {
      type: "Tabs",
      props: {
        tabs: [
          { label: "Starter", value: "starter" },
          { label: "Team", value: "team" },
        ],
        value: { $bindState: "/plan" },
      },
      children: ["starter", "team"],
    },
    starter: {
      type: "Card",
      props: { title: "Starter", description: "Free, for one person." },
      children: ["starter-features"],
      visible: { $state: "/plan", eq: "starter" },
    },
    "starter-features": {
      type: "Table",
      props: {
        columns: ["Feature", "Included"],
        rows: [
          ["Projects", "3"],
          ["Screens a month", "50"],
          ["Support", "Community"],
        ],
      },
    },
    team: {
      type: "Card",
      props: { title: "Team", description: "$12 a seat, billed monthly." },
      children: ["team-badge", "team-features"],
      visible: { $state: "/plan", eq: "team" },
    },
    "team-badge": {
      type: "Badge",
      props: { text: "Most chosen", variant: "secondary" },
    },
    "team-features": {
      type: "Table",
      props: {
        columns: ["Feature", "Included"],
        rows: [
          ["Projects", "Unlimited"],
          ["Screens a month", "Unlimited"],
          ["Support", "Priority"],
        ],
      },
    },
  },
}

/** A screen as a model writes it: its root, its state, then each element, a JSON Patch a line. */
export function lines(spec: Spec): string[] {
  return [
    { op: "add", path: "/root", value: spec.root },
    { op: "add", path: "/state", value: spec.state },
    ...Object.entries(spec.elements).map(([key, element]) => ({
      op: "add",
      path: `/elements/${key}`,
      value: element,
    })),
  ].map((patch) => JSON.stringify(patch))
}
