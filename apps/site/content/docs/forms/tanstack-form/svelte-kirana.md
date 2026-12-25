---
title: TanStack Form
description: Build forms in Svelte using TanStack Form and Zod.
section: forms
keywords: [tanstack form, forms, zod, validation, field, svelte]
---

# TanStack Form

This guide explores how to build forms using TanStack Form's Svelte adapter. You'll learn to create forms with the `<Field />` component, implement schema validation with Zod, handle errors, and ensure accessibility.

## Demo

We'll start by building the following form. It has a simple text input and a textarea. On submit, we'll validate the form data and display any errors.

> [!NOTE]
> For the purpose of this demo, we have intentionally disabled browser validation to show how schema validation and form errors work in TanStack Form. It is recommended to add basic browser validation in your production code.

<!-- ::preview item="form-tanstack-demo" height="700" combinations="svelte/kirana" -->

## Approach

This form leverages TanStack Form for powerful, headless form handling. We'll build our form using the `<Field />` component, which gives you **complete flexibility over the markup and styling**.

- Uses TanStack Form's `createForm` function for form state management.
- `form.Field` component with a `children` snippet for controlled inputs.
- `<Field />` components for building accessible forms.
- Client-side validation using Zod.
- Real-time validation feedback.

## Installation

Install TanStack Form and Zod:

<!-- ::install packages="@tanstack/svelte-form zod" -->

Then the components the form is built from:

<!-- ::install exec="kirana-style ui add button card field input input-group" -->

## Anatomy

Here's a basic example of a form using TanStack Form with the `<Field />` component. The field's snippet is given the field: its `state` and its handlers.

```svelte showLineNumbers {7-29}
<form
  onsubmit={(event) => {
    event.preventDefault()
    void form.handleSubmit()
  }}
>
  <FieldGroup>
    <form.Field name="title">
      {#snippet children(field)}
        {const isInvalid = $derived(
          field.state.meta.isTouched && !field.state.meta.isValid
        )}
        <Field data-invalid={isInvalid}>
          <FieldLabel for={field.name}>Bug Title</FieldLabel>
          <Input
            id={field.name}
            name={field.name}
            value={field.state.value}
            onblur={field.handleBlur}
            oninput={(event) => field.handleChange(event.currentTarget.value)}
            aria-invalid={isInvalid}
            placeholder="Login button not working on mobile"
            autocomplete="off"
          />
          <FieldDescription>
            Provide a concise title for your bug report.
          </FieldDescription>
          {#if isInvalid}
            <FieldError errors={field.state.meta.errors} />
          {/if}
        </Field>
      {/snippet}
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

```ts showLineNumbers title="form.svelte"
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

Use the `createForm` function from TanStack Form to create your form instance with Zod validation. It takes a function returning the options.

```svelte showLineNumbers title="form.svelte" {10-21}
<script lang="ts">
  import { createForm } from "@tanstack/svelte-form"
  import { toast } from "svelte-sonner"
  import * as z from "zod"

  const formSchema = z.object({
    // ...
  })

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
</script>

<form
  onsubmit={(event) => {
    event.preventDefault()
    void form.handleSubmit()
  }}
>
  <!-- ... -->
</form>
```

We are using `onSubmit` to validate the form data here. TanStack Form supports other validation modes, which you can read about in the [documentation](https://tanstack.com/form/latest/docs/framework/svelte/guides/validation).

### Build the form

We can now build the form using the `form.Field` component from TanStack Form and the `<Field />` component. The toast shows the submitted values with a component of the demo's own, given them through Sonner's `componentProps`.

<!-- ::demo-source item="form-tanstack-demo" title="form.svelte" combinations="svelte/kirana" -->

<!-- ::demo-source item="form-tanstack-demo" parts="true" combinations="svelte/kirana" -->

### Done

That's it. You now have a fully accessible form with client-side validation.

When you submit the form, the `onSubmit` function will be called with the validated form data. If the form data is invalid, TanStack Form will display the errors next to each field.

## Validation

### Client-side Validation

TanStack Form validates your form data using the Zod schema. Validation happens in real-time as the user types.

```ts showLineNumbers title="form.svelte" {12-14}
import { createForm } from "@tanstack/svelte-form"

const formSchema = z.object({
  // ...
})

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
```

### Validation Modes

TanStack Form supports different validation strategies through the `validators` option:

| Mode         | Description                          |
| ------------ | ------------------------------------ |
| `"onChange"` | Validation triggers on every change. |
| `"onBlur"`   | Validation triggers on blur.         |
| `"onSubmit"` | Validation triggers on submit.       |

```ts showLineNumbers title="form.svelte" {6-10}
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

```svelte showLineNumbers title="form.svelte" {3-5,7,16}
<form.Field name="email">
  {#snippet children(field)}
    {const isInvalid = $derived(
      field.state.meta.isTouched && !field.state.meta.isValid
    )}
    <Field data-invalid={isInvalid}>
      <FieldLabel for={field.name}>Email</FieldLabel>
      <Input
        id={field.name}
        name={field.name}
        value={field.state.value}
        onblur={field.handleBlur}
        oninput={(event) => field.handleChange(event.currentTarget.value)}
        type="email"
        aria-invalid={isInvalid}
      />
      {#if isInvalid}
        <FieldError errors={field.state.meta.errors} />
      {/if}
    </Field>
  {/snippet}
</form.Field>
```

## Working with Different Field Types

### Input

- For input fields, give the `<Input />` component `field.state.value` as its `value`, and call `field.handleChange` from its `oninput`.
- To show errors, add the `aria-invalid` attribute to the `<Input />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-input" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<form.Field name="username">
  {#snippet children(field)}
    {const isInvalid = $derived(
      field.state.meta.isTouched && !field.state.meta.isValid
    )}
    <Field data-invalid={isInvalid}>
      <FieldLabel for="form-tanstack-input-username">Username</FieldLabel>
      <Input
        id="form-tanstack-input-username"
        name={field.name}
        value={field.state.value}
        onblur={field.handleBlur}
        oninput={(event) => field.handleChange(event.currentTarget.value)}
        aria-invalid={isInvalid}
        placeholder="kirana"
        autocomplete="username"
      />
      <FieldDescription>
        This is your public display name. Must be between 3 and 10 characters.
        Must only contain letters, numbers, and underscores.
      </FieldDescription>
      {#if isInvalid}
        <FieldError errors={field.state.meta.errors} />
      {/if}
    </Field>
  {/snippet}
</form.Field>
```

### Textarea

- For textarea fields, give the `<Textarea />` component `field.state.value` as its `value`, and call `field.handleChange` from its `oninput`.
- To show errors, add the `aria-invalid` attribute to the `<Textarea />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-textarea" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<script lang="ts">
  const styles = {
    textarea: css({ minHeight: "120px" }),
  }
</script>

<form.Field name="about">
  {#snippet children(field)}
    {const isInvalid = $derived(
      field.state.meta.isTouched && !field.state.meta.isValid
    )}
    <Field data-invalid={isInvalid}>
      <FieldLabel for="form-tanstack-textarea-about">More about you</FieldLabel>
      <Textarea
        id="form-tanstack-textarea-about"
        name={field.name}
        value={field.state.value}
        onblur={field.handleBlur}
        oninput={(event) => field.handleChange(event.currentTarget.value)}
        aria-invalid={isInvalid}
        placeholder="I'm a software engineer..."
        sx={styles.textarea}
      />
      <FieldDescription>
        Tell us more about yourself. This will be used to help us personalize
        your experience.
      </FieldDescription>
      {#if isInvalid}
        <FieldError errors={field.state.meta.errors} />
      {/if}
    </Field>
  {/snippet}
</form.Field>
```

### Select

- For select components, bind the `<Select />` component's `value` to the field with a function binding: `bind:value={get, set}` reads `field.state.value` and calls `field.handleChange`.
- To show errors, add the `aria-invalid` attribute to the `<SelectTrigger />` component and the `data-invalid` attribute to the `<Field />` component.
- Give the `<Select />` its `items`, each value's label, which the trigger shows.

<!-- ::preview item="form-tanstack-select" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<script lang="ts">
  const styles = {
    trigger: css({ minWidth: "120px" }),
  }

  // What the trigger shows for each value: the select reads it from `items`.
  const items = [
    { label: "Auto", value: "auto" },
    { label: "English", value: "en" },
  ]
</script>

<form.Field name="language">
  {#snippet children(field)}
    {const isInvalid = $derived(
      field.state.meta.isTouched && !field.state.meta.isValid
    )}
    <Field orientation="responsive" data-invalid={isInvalid}>
      <FieldContent>
        <FieldLabel for="form-tanstack-select-language">
          Spoken Language
        </FieldLabel>
        <FieldDescription>
          For best results, select the language you speak.
        </FieldDescription>
        {#if isInvalid}
          <FieldError errors={field.state.meta.errors} />
        {/if}
      </FieldContent>
      <Select
        {items}
        name={field.name}
        bind:value={
          () => field.state.value,
          (value) => field.handleChange(typeof value === "string" ? value : "")
        }
      >
        <SelectTrigger
          id="form-tanstack-select-language"
          aria-invalid={isInvalid}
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
  {/snippet}
</form.Field>
```

### Checkbox

- For a checkbox, give the `<Checkbox />` component `field.state.value` as its `checked`, and call `field.handleChange` from its `onCheckedChange`, which is given `{ checked }`.
- To show errors, add the `aria-invalid` attribute to the `<Checkbox />` component and the `data-invalid` attribute to the `<Field />` component.
- For checkbox arrays, use `mode="array"` on the `<form.Field />` component and TanStack Form's array helpers, `pushValue` and `removeValue`.
- Remember to add `data-slot="checkbox-group"` to the `<FieldGroup />` component for proper styling and spacing.

<!-- ::preview item="form-tanstack-checkbox" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<script lang="ts">
  const styles = {
    normal: css({ fontWeight: { "*": null, base: fontWeight.normal } }),
  }

  /** The list field with `id` added when its box is checked, and taken out when it is not. */
  function toggle(
    field: {
      state: { value: string[] }
      pushValue: (value: string) => void
      removeValue: (index: number) => unknown
    },
    id: string,
    checked: boolean | "indeterminate"
  ) {
    if (checked === true) {
      field.pushValue(id)
    } else {
      const index = field.state.value.indexOf(id)
      if (index > -1) {
        field.removeValue(index)
      }
    }
  }
</script>

<form.Field name="tasks" mode="array">
  {#snippet children(field)}
    {const isInvalid = $derived(
      field.state.meta.isTouched && !field.state.meta.isValid
    )}
    <FieldSet>
      <FieldLegend variant="label">Tasks</FieldLegend>
      <FieldDescription>
        Get notified when tasks you've created have updates.
      </FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        {#each tasks as task (task.id)}
          <Field orientation="horizontal" data-invalid={isInvalid}>
            <Checkbox
              id={`form-tanstack-checkbox-${task.id}`}
              name={field.name}
              aria-invalid={isInvalid}
              checked={field.state.value.includes(task.id)}
              onCheckedChange={(details: {
                checked: boolean | "indeterminate"
              }) => toggle(field, task.id, details.checked)}
            />
            <FieldLabel
              for={`form-tanstack-checkbox-${task.id}`}
              sx={styles.normal}
            >
              {task.label}
            </FieldLabel>
          </Field>
        {/each}
      </FieldGroup>
      {#if isInvalid}
        <FieldError errors={field.state.meta.errors} />
      {/if}
    </FieldSet>
  {/snippet}
</form.Field>
```

### Radio Group

- For radio groups, give the `<RadioGroup />` component `field.state.value` as its `value`, and call `field.handleChange` from its `onValueChange`, which is given `{ value }`.
- To show errors, add the `aria-invalid` attribute to the `<RadioGroupItem />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-radiogroup" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<form.Field name="plan">
  {#snippet children(field)}
    {const isInvalid = $derived(
      field.state.meta.isTouched && !field.state.meta.isValid
    )}
    <FieldSet>
      <FieldLegend>Plan</FieldLegend>
      <FieldDescription>
        You can upgrade or downgrade your plan at any time.
      </FieldDescription>
      <RadioGroup
        name={field.name}
        value={field.state.value}
        onValueChange={(details: { value: string | null }) =>
          field.handleChange(details.value ?? "")}
      >
        {#each plans as plan (plan.id)}
          <FieldLabel for={`form-tanstack-radiogroup-${plan.id}`}>
            <Field orientation="horizontal" data-invalid={isInvalid}>
              <FieldContent>
                <FieldTitle>{plan.title}</FieldTitle>
                <FieldDescription>{plan.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem
                value={plan.id}
                id={`form-tanstack-radiogroup-${plan.id}`}
                aria-invalid={isInvalid}
              />
            </Field>
          </FieldLabel>
        {/each}
      </RadioGroup>
      {#if isInvalid}
        <FieldError errors={field.state.meta.errors} />
      {/if}
    </FieldSet>
  {/snippet}
</form.Field>
```

### Switch

- For switches, give the `<Switch />` component `field.state.value` as its `checked`, and call `field.handleChange` from its `onCheckedChange`, which is given `{ checked }`.
- To show errors, add the `aria-invalid` attribute to the `<Switch />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-switch" height="500" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<form.Field name="twoFactor">
  {#snippet children(field)}
    {const isInvalid = $derived(
      field.state.meta.isTouched && !field.state.meta.isValid
    )}
    <Field orientation="horizontal" data-invalid={isInvalid}>
      <FieldContent>
        <FieldLabel for="form-tanstack-switch-twoFactor">
          Multi-factor authentication
        </FieldLabel>
        <FieldDescription>
          Enable multi-factor authentication to secure your account.
        </FieldDescription>
        {#if isInvalid}
          <FieldError errors={field.state.meta.errors} />
        {/if}
      </FieldContent>
      <Switch
        id="form-tanstack-switch-twoFactor"
        name={field.name}
        checked={field.state.value}
        onCheckedChange={(details: { checked: boolean }) =>
          field.handleChange(details.checked)}
        aria-invalid={isInvalid}
      />
    </Field>
  {/snippet}
</form.Field>
```

### Complex Forms

Here is an example of a more complex form with multiple fields and validation.

<!-- ::preview item="form-tanstack-complex" height="1100" combinations="svelte/kirana" -->

## Resetting the Form

Use `form.reset()` to reset the form to its default values.

```svelte showLineNumbers
<Button type="button" variant="outline" onclick={() => form.reset()}>
  Reset
</Button>
```

## Array Fields

TanStack Form provides powerful array field management with `mode="array"`. This allows you to dynamically add, remove, and update array items with full validation support.

<!-- ::preview item="form-tanstack-array" height="700" combinations="svelte/kirana" -->

This example demonstrates managing multiple email addresses with array fields. Users can add up to 5 email addresses, remove individual addresses, and each address is validated independently.

### Array Field Structure

Use `mode="array"` on the parent field to enable array field management.

```svelte showLineNumbers title="form.svelte" {1,8-10}
<form.Field name="emails" mode="array">
  {#snippet children(field)}
    <FieldSet>
      <FieldLegend variant="label">Email Addresses</FieldLegend>
      <FieldDescription>
        Add up to 5 email addresses where we can contact you.
      </FieldDescription>
      <FieldGroup>
        <!-- A nested field for each array item -->
      </FieldGroup>
    </FieldSet>
  {/snippet}
</form.Field>
```

### Nested Fields

Access individual array items using bracket notation: `fieldName[index].propertyName`. This example uses `InputGroup` to display the remove button inline with the input.

```svelte showLineNumbers title="form.svelte"
{#each field.state.value as _, index (index)}
  <form.Field name={`emails[${index}].address`}>
    {#snippet children(subField)}
      {const isSubFieldInvalid = $derived(
        subField.state.meta.isTouched && !subField.state.meta.isValid
      )}
      <Field orientation="horizontal" data-invalid={isSubFieldInvalid}>
        <FieldContent>
          <InputGroup>
            <InputGroupInput
              id={`form-tanstack-array-email-${index}`}
              name={subField.name}
              value={subField.state.value}
              onblur={subField.handleBlur}
              oninput={(event: Event & { currentTarget: HTMLInputElement }) =>
                subField.handleChange(event.currentTarget.value)}
              aria-invalid={isSubFieldInvalid}
              placeholder="name@example.com"
              type="email"
            />
            {#if field.state.value.length > 1}
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onclick={() => field.removeValue(index)}
                  aria-label={`Remove email ${index + 1}`}
                >
                  <XIcon />
                </InputGroupButton>
              </InputGroupAddon>
            {/if}
          </InputGroup>
          {#if isSubFieldInvalid}
            <FieldError errors={subField.state.meta.errors} />
          {/if}
        </FieldContent>
      </Field>
    {/snippet}
  </form.Field>
{/each}
```

### Adding Items

Use `field.pushValue(item)` to add items to an array field. You can disable the button when the array reaches its maximum length.

```svelte showLineNumbers title="form.svelte"
<Button
  type="button"
  variant="outline"
  size="sm"
  onclick={() => field.pushValue({ address: "" })}
  disabled={field.state.value.length >= 5}
>
  Add Email Address
</Button>
```

### Removing Items

Use `field.removeValue(index)` to remove items from an array field. You can conditionally show the remove button only when there's more than one item.

```svelte showLineNumbers title="form.svelte"
{#if field.state.value.length > 1}
  <InputGroupButton
    onclick={() => field.removeValue(index)}
    aria-label={`Remove email ${index + 1}`}
  >
    <XIcon />
  </InputGroupButton>
{/if}
```

### Array Validation

Validate array fields using Zod's array methods.

```ts showLineNumbers title="form.svelte"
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
