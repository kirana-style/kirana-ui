---
title: TanStack Form
description: Build forms in Solid using TanStack Form and Zod.
section: forms
keywords: [tanstack form, forms, zod, validation, field, solid]
---

# TanStack Form

This guide explores how to build forms using TanStack Form on Solid. You'll learn to create forms with the `<Field />` component, implement schema validation with Zod, handle errors, and ensure accessibility.

## Demo

We'll start by building the following form. It has a simple text input and a textarea. On submit, we'll validate the form data and display any errors.

> [!NOTE]
> For the purpose of this demo, we have intentionally disabled browser validation to show how schema validation and form errors work in TanStack Form. It is recommended to add basic browser validation in your production code.

<!-- ::preview item="form-tanstack-demo" height="700" combinations="solid/kirana" -->

## Approach

This form leverages TanStack Form for powerful, headless form handling. We'll build our form using the `<Field />` component, which gives you **complete flexibility over the markup and styling**.

- Uses `createForm` for form state management, the binding's, on TanStack Form's core.
- `form.Field` component with a function child for controlled inputs: it is given the field as an accessor, `field()`.
- `<Field />` components for building accessible forms.
- Client-side validation using Zod.
- Real-time validation feedback.

## Installation

TanStack Form's Solid adapter, `@tanstack/solid-form`, is written for Solid 1, so on Solid 2 the form is built on its core, `@tanstack/form-core`, with a binding of its own: `components/tanstack-form.tsx`, shown with the finished form below. It gives `createForm` and `form.Field` as the adapter does. Install TanStack Form's core and Zod:

<!-- ::install packages="@tanstack/form-core zod" -->

Then copy `components/tanstack-form.tsx` from [Build the form](#build-the-form) into your project.

Then the components the form is built from:

<!-- ::install exec="kirana-style ui add button card field input input-group" -->

## Anatomy

Here's a basic example of a form using TanStack Form with the `<Field />` component.

```tsx showLineNumbers {7-31}
<form
  onSubmit={(event) => {
    event.preventDefault()
    void form.handleSubmit()
  }}
>
  <FieldGroup>
    <form.Field name="title">
      {(field) => {
        const isInvalid = () =>
          field().state.meta.isTouched && !field().state.meta.isValid
        return (
          <Field data-invalid={isInvalid()}>
            <FieldLabel for={field().name}>Bug Title</FieldLabel>
            <Input
              id={field().name}
              name={field().name}
              value={field().state.value}
              onBlur={() => field().handleBlur()}
              onInput={(event) =>
                field().handleChange(event.currentTarget.value)
              }
              aria-invalid={isInvalid() ? "true" : "false"}
              placeholder="Login button not working on mobile"
              autocomplete="off"
            />
            <FieldDescription>
              Provide a concise title for your bug report.
            </FieldDescription>
            {isInvalid() && <FieldError errors={field().state.meta.errors} />}
          </Field>
        )
      }}
    </form.Field>
  </FieldGroup>
  <Button type="submit">Submit</Button>
</form>
```

## Form

### Create a schema

We'll start by defining the shape of our form using a Zod schema.

> [!NOTE]
> This example uses Zod 4 for schema validation. TanStack Form integrates seamlessly with Zod and other Standard Schema validation libraries through its validators API.

```tsx showLineNumbers title="form.tsx"
import * as z from "zod"

const formSchema = z.object({
  title: z
    .string()
    .min(5, "Bug title must be at least 5 characters.")
    .max(32, "Bug title must be at most 32 characters."),
  description: z
    .string()
    .min(20, "Description must be at least 20 characters.")
    .max(100, "Description must be at most 100 characters."),
})
```

### Set up the form

Use `createForm` to create your form instance with Zod validation. It takes a function returning the options.

```tsx showLineNumbers title="form.tsx" {10-21}
import { createForm } from "@/components/tanstack-form"
import { toast } from "solid-sonner"
import * as z from "zod"

const formSchema = z.object({
  // ...
})

export function BugReportForm() {
  const form = createForm(() => ({
    defaultValues: {
      title: "",
      description: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      toast.success("Form submitted successfully")
    },
  }))

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      {/* ... */}
    </form>
  )
}
```

We are using `onSubmit` to validate the form data here. TanStack Form supports other validation modes, which you can read about in the [documentation](https://tanstack.com/form/latest/docs/framework/solid/guides/validation).

### Build the form

We can now build the form using the `form.Field` component and the `<Field />` component.

<!-- ::demo-source item="form-tanstack-demo" title="form.tsx" combinations="solid/kirana" -->

The binding, `components/tanstack-form.tsx`:

<!-- ::demo-source item="form-tanstack-demo" parts="true" combinations="solid/kirana" -->

### Done

That's it. You now have a fully accessible form with client-side validation.

When you submit the form, the `onSubmit` function will be called with the validated form data. If the form data is invalid, TanStack Form will display the errors next to each field.

## Validation

### Client-side Validation

TanStack Form validates your form data using the Zod schema. Validation happens in real-time as the user types.

```tsx showLineNumbers title="form.tsx" {12-14}
import { createForm } from "@/components/tanstack-form"

const formSchema = z.object({
  // ...
})

export function BugReportForm() {
  const form = createForm(() => ({
    defaultValues: {
      title: "",
      description: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      console.log(value)
    },
  }))

  return <form onSubmit={/* ... */}>{/* ... */}</form>
}
```

### Validation Modes

TanStack Form supports different validation strategies through the `validators` option:

| Mode         | Description                          |
| ------------ | ------------------------------------ |
| `"onChange"` | Validation triggers on every change. |
| `"onBlur"`   | Validation triggers on blur.         |
| `"onSubmit"` | Validation triggers on submit.       |

```tsx showLineNumbers title="form.tsx" {6-10}
const form = createForm(() => ({
  defaultValues: {
    title: "",
    description: "",
  },
  validators: {
    onSubmit: formSchema,
    onChange: formSchema,
    onBlur: formSchema,
  },
}))
```

## Displaying Errors

Display errors next to the field using `<FieldError />`. For styling and accessibility:

- Add the `data-invalid` attribute to the `<Field />` component.
- Add the `aria-invalid` attribute to the form control such as `<Input />`, `<SelectTrigger />`, `<Checkbox />`, etc.

```tsx showLineNumbers title="form.tsx"
<form.Field name="email">
  {(field) => {
    const isInvalid = () =>
      field().state.meta.isTouched && !field().state.meta.isValid
    return (
      <Field data-invalid={isInvalid()}>
        <FieldLabel for={field().name}>Email</FieldLabel>
        <Input
          id={field().name}
          name={field().name}
          value={field().state.value}
          onBlur={() => field().handleBlur()}
          onInput={(event) => field().handleChange(event.currentTarget.value)}
          type="email"
          aria-invalid={isInvalid() ? "true" : "false"}
        />
        {isInvalid() && <FieldError errors={field().state.meta.errors} />}
      </Field>
    )
  }}
</form.Field>
```

## Working with Different Field Types

### Input

- For input fields, give the `<Input />` component `field().state.value` as its `value`, and call `field().handleChange` from its `onInput`.
- To show errors, add the `aria-invalid` attribute to the `<Input />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-input" height="700" combinations="solid/kirana" -->

```tsx showLineNumbers title="form.tsx"
<form.Field name="username">
  {(field) => {
    const isInvalid = () =>
      field().state.meta.isTouched && !field().state.meta.isValid
    return (
      <Field data-invalid={isInvalid()}>
        <FieldLabel for="form-tanstack-input-username">Username</FieldLabel>
        <Input
          id="form-tanstack-input-username"
          name={field().name}
          value={field().state.value}
          onBlur={() => field().handleBlur()}
          onInput={(event) => field().handleChange(event.currentTarget.value)}
          aria-invalid={isInvalid() ? "true" : "false"}
          placeholder="kirana"
          autocomplete="username"
        />
        <FieldDescription>
          This is your public display name. Must be between 3 and 10 characters.
          Must only contain letters, numbers, and underscores.
        </FieldDescription>
        {isInvalid() && <FieldError errors={field().state.meta.errors} />}
      </Field>
    )
  }}
</form.Field>
```

### Textarea

- For textarea fields, give the `<Textarea />` component `field().state.value` as its `value`, and call `field().handleChange` from its `onInput`.
- To show errors, add the `aria-invalid` attribute to the `<Textarea />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-textarea" height="700" combinations="solid/kirana" -->

```tsx showLineNumbers title="form.tsx"
const styles = {
  textarea: css({ minHeight: "120px" }),
}

<form.Field name="about">
  {(field) => {
    const isInvalid = () =>
      field().state.meta.isTouched && !field().state.meta.isValid
    return (
      <Field data-invalid={isInvalid()}>
        <FieldLabel for="form-tanstack-textarea-about">
          More about you
        </FieldLabel>
        <Textarea
          id="form-tanstack-textarea-about"
          name={field().name}
          value={field().state.value}
          onBlur={() => field().handleBlur()}
          onInput={(event) => field().handleChange(event.currentTarget.value)}
          aria-invalid={isInvalid() ? "true" : "false"}
          placeholder="I'm a software engineer..."
          sx={styles.textarea}
        />
        <FieldDescription>
          Tell us more about yourself. This will be used to help us personalize
          your experience.
        </FieldDescription>
        {isInvalid() && <FieldError errors={field().state.meta.errors} />}
      </Field>
    )
  }}
</form.Field>
```

### Select

- For select components, give the `<Select />` component `field().state.value` as its `value`, and call `field().handleChange` from its `onValueChange`, which is given `{ value }`.
- To show errors, add the `aria-invalid` attribute to the `<SelectTrigger />` component and the `data-invalid` attribute to the `<Field />` component.
- Give the `<Select />` its `items`, each value's label, which the trigger shows.

<!-- ::preview item="form-tanstack-select" height="700" combinations="solid/kirana" -->

```tsx showLineNumbers title="form.tsx"
const styles = {
  trigger: css({ minWidth: "120px" }),
}

// What the trigger shows for each value: the select reads it from `items`.
const items = [
  { label: "Auto", value: "auto" },
  { label: "English", value: "en" },
]

<form.Field name="language">
  {(field) => {
    const isInvalid = () =>
      field().state.meta.isTouched && !field().state.meta.isValid
    return (
      <Field orientation="responsive" data-invalid={isInvalid()}>
        <FieldContent>
          <FieldLabel for="form-tanstack-select-language">
            Spoken Language
          </FieldLabel>
          <FieldDescription>
            For best results, select the language you speak.
          </FieldDescription>
          {isInvalid() && <FieldError errors={field().state.meta.errors} />}
        </FieldContent>
        <Select
          items={items}
          name={field().name}
          value={field().state.value}
          onValueChange={({ value }) => field().handleChange(value ?? "")}
        >
          <SelectTrigger
            id="form-tanstack-select-language"
            aria-invalid={isInvalid() ? "true" : "false"}
            sx={styles.trigger}
          >
            <SelectValue placeholder="Select" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="auto">Auto</SelectItem>
            <SelectItem value="en">English</SelectItem>
          </SelectContent>
        </Select>
      </Field>
    )
  }}
</form.Field>
```

### Checkbox

- For a checkbox, give the `<Checkbox />` component `field().state.value` as its `checked`, and call `field().handleChange` from its `onCheckedChange`, which is given `{ checked }`.
- To show errors, add the `aria-invalid` attribute to the `<Checkbox />` component and the `data-invalid` attribute to the `<Field />` component.
- For checkbox arrays, use `mode="array"` on the `<form.Field />` component and TanStack Form's array helpers, `pushValue` and `removeValue`.
- Remember to add `data-slot="checkbox-group"` to the `<FieldGroup />` component for proper styling and spacing.

<!-- ::preview item="form-tanstack-checkbox" height="700" combinations="solid/kirana" -->

```tsx showLineNumbers title="form.tsx"
const styles = {
  normal: css({ fontWeight: { "*": null, base: fontWeight.normal } }),
}

<form.Field name="tasks" mode="array">
  {(field) => {
    const isInvalid = () =>
      field().state.meta.isTouched && !field().state.meta.isValid
    return (
      <FieldSet>
        <FieldLegend variant="label">Tasks</FieldLegend>
        <FieldDescription>
          Get notified when tasks you&apos;ve created have updates.
        </FieldDescription>
        <FieldGroup data-slot="checkbox-group">
          <For each={tasks}>
            {(task) => (
              <Field orientation="horizontal" data-invalid={isInvalid()}>
                <Checkbox
                  id={`form-tanstack-checkbox-${task.id}`}
                  name={field().name}
                  aria-invalid={isInvalid() ? "true" : "false"}
                  checked={field().state.value.includes(task.id)}
                  onCheckedChange={({ checked }: { checked: boolean | "indeterminate" }) => {
                    if (checked) {
                      field().pushValue(task.id)
                    } else {
                      const index = field().state.value.indexOf(task.id)
                      if (index > -1) {
                        field().removeValue(index)
                      }
                    }
                  }}
                />
                <FieldLabel
                  for={`form-tanstack-checkbox-${task.id}`}
                  sx={styles.normal}
                >
                  {task.label}
                </FieldLabel>
              </Field>
            )}
          </For>
        </FieldGroup>
        {isInvalid() && <FieldError errors={field().state.meta.errors} />}
      </FieldSet>
    )
  }}
</form.Field>
```

### Radio Group

- For radio groups, give the `<RadioGroup />` component `field().state.value` as its `value`, and call `field().handleChange` from its `onValueChange`, which is given `{ value }`.
- To show errors, add the `aria-invalid` attribute to the `<RadioGroupItem />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-radiogroup" height="700" combinations="solid/kirana" -->

```tsx showLineNumbers title="form.tsx"
<form.Field name="plan">
  {(field) => {
    const isInvalid = () =>
      field().state.meta.isTouched && !field().state.meta.isValid
    return (
      <FieldSet>
        <FieldLegend>Plan</FieldLegend>
        <FieldDescription>
          You can upgrade or downgrade your plan at any time.
        </FieldDescription>
        <RadioGroup
          name={field().name}
          value={field().state.value}
          onValueChange={(details: { value: string | null }) =>
            field().handleChange(details.value ?? "")
          }
        >
          <For each={plans}>
            {(plan) => (
              <FieldLabel for={`form-tanstack-radiogroup-${plan.id}`}>
                <Field orientation="horizontal" data-invalid={isInvalid()}>
                  <FieldContent>
                    <FieldTitle>{plan.title}</FieldTitle>
                    <FieldDescription>{plan.description}</FieldDescription>
                  </FieldContent>
                  <RadioGroupItem
                    value={plan.id}
                    id={`form-tanstack-radiogroup-${plan.id}`}
                    aria-invalid={isInvalid() ? "true" : "false"}
                  />
                </Field>
              </FieldLabel>
            )}
          </For>
        </RadioGroup>
        {isInvalid() && <FieldError errors={field().state.meta.errors} />}
      </FieldSet>
    )
  }}
</form.Field>
```

### Switch

- For switches, give the `<Switch />` component `field().state.value` as its `checked`, and call `field().handleChange` from its `onCheckedChange`, which is given `{ checked }`.
- To show errors, add the `aria-invalid` attribute to the `<Switch />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-switch" height="500" combinations="solid/kirana" -->

```tsx showLineNumbers title="form.tsx"
<form.Field name="twoFactor">
  {(field) => {
    const isInvalid = () =>
      field().state.meta.isTouched && !field().state.meta.isValid
    return (
      <Field orientation="horizontal" data-invalid={isInvalid()}>
        <FieldContent>
          <FieldLabel for="form-tanstack-switch-twoFactor">
            Multi-factor authentication
          </FieldLabel>
          <FieldDescription>
            Enable multi-factor authentication to secure your account.
          </FieldDescription>
          {isInvalid() && <FieldError errors={field().state.meta.errors} />}
        </FieldContent>
        <Switch
          id="form-tanstack-switch-twoFactor"
          name={field().name}
          checked={field().state.value}
          onCheckedChange={(details: { checked: boolean }) =>
            field().handleChange(details.checked)
          }
          aria-invalid={isInvalid() ? "true" : "false"}
        />
      </Field>
    )
  }}
</form.Field>
```

### Complex Forms

Here is an example of a more complex form with multiple fields and validation.

<!-- ::preview item="form-tanstack-complex" height="1100" combinations="solid/kirana" -->

## Resetting the Form

Use `form.reset()` to reset the form to its default values.

```tsx showLineNumbers
<Button type="button" variant="outline" onClick={() => form.reset()}>
  Reset
</Button>
```

## Array Fields

TanStack Form provides powerful array field management with `mode="array"`. This allows you to dynamically add, remove, and update array items with full validation support.

<!-- ::preview item="form-tanstack-array" height="700" combinations="solid/kirana" -->

This example demonstrates managing multiple email addresses with array fields. Users can add up to 5 email addresses, remove individual addresses, and each address is validated independently.

### Array Field Structure

Use `mode="array"` on the parent field to enable array field management.

```tsx showLineNumbers title="form.tsx"
<form.Field name="emails" mode="array">
  {(field) => (
    <FieldSet>
      <FieldLegend variant="label">Email Addresses</FieldLegend>
      <FieldDescription>
        Add up to 5 email addresses where we can contact you.
      </FieldDescription>
      <FieldGroup>
        <For each={field().state.value}>
          {(_, index) => (
            // Nested field for each array item
          )}
        </For>
      </FieldGroup>
    </FieldSet>
  )}
</form.Field>
```

### Nested Fields

Access individual array items using bracket notation: `fieldName[index].propertyName`. A `<For>` row's `index` is an accessor. This example uses `InputGroup` to display the remove button inline with the input.

```tsx showLineNumbers title="form.tsx"
<form.Field name={`emails[${index()}].address`}>
  {(subField) => {
    const isSubFieldInvalid = () =>
      subField().state.meta.isTouched && !subField().state.meta.isValid
    return (
      <Field orientation="horizontal" data-invalid={isSubFieldInvalid()}>
        <FieldContent>
          <InputGroup>
            <InputGroupInput
              id={`form-tanstack-array-email-${index()}`}
              name={subField().name}
              value={subField().state.value}
              onBlur={() => subField().handleBlur()}
              onInput={(
                event: InputEvent & { currentTarget: HTMLInputElement }
              ) => subField().handleChange(event.currentTarget.value)}
              aria-invalid={isSubFieldInvalid() ? "true" : "false"}
              placeholder="name@example.com"
              type="email"
            />
            {field().state.value.length > 1 && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => field().removeValue(index())}
                  aria-label={`Remove email ${index() + 1}`}
                >
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>
          {isSubFieldInvalid() && (
            <FieldError errors={subField().state.meta.errors} />
          )}
        </FieldContent>
      </Field>
    )
  }}
</form.Field>
```

### Adding Items

Use `field().pushValue(item)` to add items to an array field. You can disable the button when the array reaches its maximum length.

```tsx showLineNumbers title="form.tsx"
<Button
  type="button"
  variant="outline"
  size="sm"
  onClick={() => field().pushValue({ address: "" })}
  disabled={field().state.value.length >= 5}
>
  Add Email Address
</Button>
```

### Removing Items

Use `field().removeValue(index)` to remove items from an array field. You can conditionally show the remove button only when there's more than one item.

```tsx showLineNumbers title="form.tsx"
{
  field().state.value.length > 1 && (
    <InputGroupButton
      onClick={() => field().removeValue(index())}
      aria-label={`Remove email ${index() + 1}`}
    >
      <XIcon />
    </InputGroupButton>
  )
}
```

### Array Validation

Validate array fields using Zod's array methods.

```tsx showLineNumbers title="form.tsx"
const formSchema = z.object({
  emails: z
    .array(
      z.object({
        address: z.string().email("Enter a valid email address."),
      })
    )
    .min(1, "Add at least one email address.")
    .max(5, "You can add up to 5 email addresses."),
})
```
