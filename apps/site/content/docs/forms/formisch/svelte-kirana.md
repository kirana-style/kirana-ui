---
title: Formisch
description: Build forms in Svelte using Formisch and Valibot.
section: forms
keywords: [formisch, forms, valibot, validation, field, svelte]
---

# Formisch

This guide covers building forms with [Formisch](https://formisch.dev), the lightweight, schema-first, and fully type-safe form library, with its Svelte adapter. We'll create forms with the `<Field />` component, validate them with Valibot schemas, handle errors, and ensure accessibility.

## Demo

We'll build the following form. It has a simple text input and a textarea. On submit, we'll validate the form data and display any errors.

> [!NOTE]
> For the purpose of this demo, we have intentionally disabled browser validation to show how schema validation and form errors work in Formisch. It is recommended to add basic browser validation in your production code.

<!-- ::preview item="form-formisch-demo" height="700" combinations="svelte/kirana" -->

## Approach

This form leverages Formisch for headless, schema-first form handling. We'll build our form using the `<Field />` component, which gives you **complete flexibility over the markup and styling**.

- Uses Formisch's `createForm` function for form state management.
- `<Form />` component to wrap the native `<form>` element with submit handling.
- `<Field />` component with a `children` snippet for controlled inputs.
- Schema validation using [Valibot](https://valibot.dev).
- Type-safe field paths inferred from the schema.

## Form Methods

Formisch exposes form operations as **top-level functions** rather than methods on a form object. Import only what you need:

```ts
import { getInput, insert, reset, submit } from "@formisch/svelte"
```

Every method follows the same signature: the **first parameter is always the form store**, and the **second parameter (if necessary) is always a config object**.

```ts
// Read a field value
const email = getInput(form, { path: ["email"] })

// Reset the form with new initial values
reset(form, { initialInput: { email: "", password: "" } })

// Move an item in a field array
move(form, { path: ["items"], from: 0, to: 3 })
```

This design keeps the API flexible and consistent across all methods. See the [full methods reference](https://formisch.dev/svelte/guides/form-methods) for details.

## Installation

Install Formisch and Valibot:

<!-- ::install packages="@formisch/svelte valibot" -->

Then the components the form is built from:

<!-- ::install exec="kirana-style ui add button card field input input-group" -->

## Anatomy

Here's a basic example of a form using the `<Field />` component from Formisch and Kirana UI's `<Field />` component. The field's snippet is given the field store.

```svelte showLineNumbers {3-21}
<Form of={form} onsubmit={handleSubmit}>
  <FieldGroup>
    <FormischField of={form} path={["title"]}>
      {#snippet children(field)}
        <Field data-invalid={field.errors !== null}>
          <FieldLabel for="form-title">Bug Title</FieldLabel>
          <Input
            {...field.props}
            id="form-title"
            value={field.input ?? ""}
            aria-invalid={field.errors !== null}
            placeholder="Login button not working on mobile"
            autocomplete="off"
          />
          <FieldDescription>
            Provide a concise title for your bug report.
          </FieldDescription>
          {#if field.errors}
            <FieldError errors={messages(field.errors)} />
          {/if}
        </Field>
      {/snippet}
    </FormischField>
  </FieldGroup>
</Form>
```

> [!NOTE]
> Formisch ships its own `Field` component. To avoid a name clash with Kirana UI's `Field`, the examples below import the Formisch one as `FormischField` and keep Kirana UI's `Field` under its original name. Formisch's errors are strings: `messages` maps them to the `{ message }` objects `<FieldError />` takes.

## Form

### Create a form schema

We'll start by defining the shape of our form using a Valibot schema. Formisch infers all input and output types directly from this schema.

```ts showLineNumbers title="form.svelte"
import * as v from "valibot"

const FormSchema = v.object({
  title: v.pipe(
    v.string(),
    v.minLength(5, "Bug title must be at least 5 characters."),
    v.maxLength(32, "Bug title must be at most 32 characters.")
  ),
  description: v.pipe(
    v.string(),
    v.minLength(20, "Description must be at least 20 characters."),
    v.maxLength(100, "Description must be at most 100 characters.")
  ),
})
```

### Set up the form

Next, we'll use the `createForm` function from Formisch to create our form instance. The schema is passed directly to `createForm`: there is no resolver step.

```svelte showLineNumbers title="form.svelte"
<script lang="ts">
  import { createForm, Field as FormischField, Form } from "@formisch/svelte"
  import type { SubmitHandler } from "@formisch/svelte"
  import * as v from "valibot"

  const FormSchema = v.object({
    // ...
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      title: "",
      description: "",
    },
  })

  const handleSubmit: SubmitHandler<typeof FormSchema> = (output) => {
    // Do something with the validated form values.
    console.log(output)
  }

  const messages = (errors: readonly string[]) =>
    errors.map((message) => ({ message }))
</script>

<Form of={form} onsubmit={handleSubmit}>
  <!-- Build the form here -->
</Form>
```

The `<Form />` component wraps a native `<form>` element. It prevents the browser's submission, runs validation, and only calls `onsubmit` when the data is valid. The `output` you receive is fully typed from the schema.

### Build the form

We can now build the form using the `<Field />` component from Formisch and Kirana UI's `<Field />` component. The toast shows the submitted values with a component of the demo's own, given them through Sonner's `componentProps`.

<!-- ::demo-source item="form-formisch-demo" title="form.svelte" combinations="svelte/kirana" -->

<!-- ::demo-source item="form-formisch-demo" parts="true" combinations="svelte/kirana" -->

### Done

That's it. You now have a fully accessible form with client-side validation.

When you submit the form, the `handleSubmit` function will be called with the validated form data. If the form data is invalid, Formisch will populate `field.errors` for each invalid field and the UI will display them.

## Validation

### Client-side Validation

Formisch validates your form data using the Valibot schema you pass to `createForm`. There is no resolver: the schema is the single source of truth for both runtime validation and static types.

```ts showLineNumbers title="form.svelte"
import { createForm } from "@formisch/svelte"

const FormSchema = v.object({
  title: v.string(),
  description: v.optional(v.string()),
})

const form = createForm({
  schema: FormSchema,
  initialInput: {
    title: "",
    description: "",
  },
})
```

### Validation Modes

Formisch separates the **first** validation from **subsequent** validations. You configure them with the `validate` and `revalidate` options on `createForm`.

```ts showLineNumbers title="form.svelte" {3-4}
const form = createForm({
  schema: FormSchema,
  validate: "blur",
  revalidate: "input",
})
```

| Option       | Value       | Description                                                     |
| ------------ | ----------- | --------------------------------------------------------------- |
| `validate`   | `"submit"`  | Validate on form submission (default).                          |
| `validate`   | `"blur"`    | Validate when a field loses focus.                              |
| `validate`   | `"input"`   | Validate on every input change.                                 |
| `validate`   | `"initial"` | Validate immediately on form creation.                          |
| `revalidate` | `"input"`   | Revalidate on every input change after the first run (default). |
| `revalidate` | `"blur"`    | Revalidate on blur after the first run.                         |
| `revalidate` | `"submit"`  | Revalidate only on form submission.                             |

## Displaying Errors

Display errors next to the field using `<FieldError />`. Formisch returns errors as an array of strings, so map them to the shape `<FieldError />` expects. For styling and accessibility:

- Add the `data-invalid` attribute to the `<Field />` component.
- Add the `aria-invalid` attribute to the form control such as `<Input />`, `<SelectTrigger />`, `<Checkbox />`, etc.

```svelte showLineNumbers title="form.svelte"
<FormischField of={form} path={["email"]}>
  {#snippet children(field)}
    <Field data-invalid={field.errors !== null}>
      <FieldLabel for="form-email">Email</FieldLabel>
      <Input
        {...field.props}
        id="form-email"
        value={field.input ?? ""}
        type="email"
        aria-invalid={field.errors !== null}
      />
      {#if field.errors}
        <FieldError errors={messages(field.errors)} />
      {/if}
    </Field>
  {/snippet}
</FormischField>
```

## Working with Different Field Types

Formisch exposes two ways to bind a field to an element:

- **Native HTML elements** (like `<Input />` and `<Textarea />`): spread `field.props` and provide `value={field.input}`. Formisch wires up `name`, the element itself, and its input, change, blur and focus handlers for you.
- **Component-library inputs** (like `<Select />`, `<Checkbox />`, `<RadioGroup />`, `<Switch />`): read the value from `field.input` and call `field.onInput(value)` to update it.

### Input

- For input fields, spread `field.props` and provide `value={field.input}`.
- To show errors, add the `aria-invalid` attribute to the `<Input />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-input" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<FormischField of={form} path={["username"]}>
  {#snippet children(field)}
    <Field data-invalid={field.errors !== null}>
      <FieldLabel for="form-username">Username</FieldLabel>
      <Input
        {...field.props}
        id="form-username"
        value={field.input ?? ""}
        aria-invalid={field.errors !== null}
      />
      {#if field.errors}
        <FieldError errors={messages(field.errors)} />
      {/if}
    </Field>
  {/snippet}
</FormischField>
```

### Textarea

- For textarea fields, spread `field.props` and provide `value={field.input}`.
- To show errors, add the `aria-invalid` attribute to the `<Textarea />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-textarea" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<script lang="ts">
  const styles = {
    about: css({ minHeight: { "*": null, base: "120px" } }),
  }
</script>

<FormischField of={form} path={["about"]}>
  {#snippet children(field)}
    <Field data-invalid={field.errors !== null}>
      <FieldLabel for="form-about">More about you</FieldLabel>
      <Textarea
        {...field.props}
        id="form-about"
        value={field.input ?? ""}
        aria-invalid={field.errors !== null}
        placeholder="I'm a software engineer..."
        sx={styles.about}
      />
      <FieldDescription>
        Tell us more about yourself. This will be used to help us personalize
        your experience.
      </FieldDescription>
      {#if field.errors}
        <FieldError errors={messages(field.errors)} />
      {/if}
    </Field>
  {/snippet}
</FormischField>
```

### Select

- For select components, bind the `<Select />` component's `value` to the field with a function binding: `bind:value={get, set}` reads `field.input` and calls `field.onInput`.
- To show errors, add the `aria-invalid` attribute to the `<SelectTrigger />` component and the `data-invalid` attribute to the `<Field />` component.
- Give the `<Select />` its `items`, each value's label, which the trigger shows.

<!-- ::preview item="form-formisch-select" height="500" combinations="svelte/kirana" -->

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

<FormischField of={form} path={["language"]}>
  {#snippet children(field)}
    <Field orientation="responsive" data-invalid={field.errors !== null}>
      <FieldContent>
        <FieldLabel for="form-language">Spoken Language</FieldLabel>
        <FieldDescription>
          For best results, select the language you speak.
        </FieldDescription>
        {#if field.errors}
          <FieldError errors={messages(field.errors)} />
        {/if}
      </FieldContent>
      <Select
        {items}
        bind:value={
          () => field.input ?? "",
          (value) => field.onInput(typeof value === "string" ? value : "")
        }
      >
        <SelectTrigger
          id="form-language"
          aria-invalid={field.errors !== null}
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
</FormischField>
```

### Checkbox

- For a single checkbox, give the `<Checkbox />` component `field.input` as its `checked`, and call `field.onInput` from its `onCheckedChange`, which is given `{ checked }`.
- For checkbox arrays, call `field.onInput` with a new array, the value added or taken out.
- To show errors, add the `aria-invalid` attribute to the `<Checkbox />` component and the `data-invalid` attribute to the `<Field />` component.
- Remember to add `data-slot="checkbox-group"` to the `<FieldGroup />` component for proper styling and spacing.

<!-- ::preview item="form-formisch-checkbox" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<script lang="ts">
  const styles = {
    normal: css({ fontWeight: { "*": null, base: fontWeight.normal } }),
  }

  /** `list` with `id` in it once its box is checked, and without it once it is not. */
  const toggled = (
    list: readonly string[],
    id: string,
    checked: boolean | "indeterminate"
  ) => (checked === true ? [...list, id] : list.filter((value) => value !== id))
</script>

<FormischField of={form} path={["tasks"]}>
  {#snippet children(field)}
    <FieldSet data-invalid={field.errors !== null}>
      <FieldLegend variant="label">Tasks</FieldLegend>
      <FieldDescription>
        Get notified when tasks you've created have updates.
      </FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        {#each tasks as task (task.id)}
          <Field orientation="horizontal" data-invalid={field.errors !== null}>
            <Checkbox
              id={`form-checkbox-${task.id}`}
              aria-invalid={field.errors !== null}
              checked={(field.input ?? []).includes(task.id)}
              onCheckedChange={(details: {
                checked: boolean | "indeterminate"
              }) =>
                field.onInput(
                  toggled(field.input ?? [], task.id, details.checked)
                )
              }
            />
            <FieldLabel for={`form-checkbox-${task.id}`} sx={styles.normal}>
              {task.label}
            </FieldLabel>
          </Field>
        {/each}
      </FieldGroup>
      {#if field.errors}
        <FieldError errors={messages(field.errors)} />
      {/if}
    </FieldSet>
  {/snippet}
</FormischField>
```

### Radio Group

- For radio groups, give the `<RadioGroup />` component `field.input` as its `value`, and call `field.onInput` from its `onValueChange`, which is given `{ value }`.
- To show errors, add the `aria-invalid` attribute to the `<RadioGroupItem />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-radiogroup" height="700" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<FormischField of={form} path={["plan"]}>
  {#snippet children(field)}
    <FieldSet data-invalid={field.errors !== null}>
      <FieldLegend>Plan</FieldLegend>
      <FieldDescription>
        You can upgrade or downgrade your plan at any time.
      </FieldDescription>
      <RadioGroup
        value={field.input ?? ""}
        onValueChange={(details: { value: string | null }) =>
          field.onInput(details.value ?? "")}
      >
        {#each plans as plan (plan.id)}
          <FieldLabel for={`form-radiogroup-${plan.id}`}>
            <Field orientation="horizontal" data-invalid={field.errors !== null}>
              <FieldContent>
                <FieldTitle>{plan.title}</FieldTitle>
                <FieldDescription>{plan.description}</FieldDescription>
              </FieldContent>
              <RadioGroupItem
                value={plan.id}
                id={`form-radiogroup-${plan.id}`}
                aria-invalid={field.errors !== null}
              />
            </Field>
          </FieldLabel>
        {/each}
      </RadioGroup>
      {#if field.errors}
        <FieldError errors={messages(field.errors)} />
      {/if}
    </FieldSet>
  {/snippet}
</FormischField>
```

### Switch

- For switches, give the `<Switch />` component `field.input` as its `checked`, and call `field.onInput` from its `onCheckedChange`, which is given `{ checked }`.
- To show errors, add the `aria-invalid` attribute to the `<Switch />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-switch" height="500" combinations="svelte/kirana" -->

```svelte showLineNumbers title="form.svelte"
<FormischField of={form} path={["twoFactor"]}>
  {#snippet children(field)}
    <Field orientation="horizontal" data-invalid={field.errors !== null}>
      <FieldContent>
        <FieldLabel for="form-twoFactor">Multi-factor authentication</FieldLabel>
        <FieldDescription>
          Enable multi-factor authentication to secure your account.
        </FieldDescription>
        {#if field.errors}
          <FieldError errors={messages(field.errors)} />
        {/if}
      </FieldContent>
      <Switch
        id="form-twoFactor"
        checked={field.input ?? false}
        onCheckedChange={(details: { checked: boolean }) =>
          field.onInput(details.checked)}
        aria-invalid={field.errors !== null}
      />
    </Field>
  {/snippet}
</FormischField>
```

### Complex Forms

Here is an example of a more complex form with multiple fields and validation.

<!-- ::preview item="form-formisch-complex" height="1300" combinations="svelte/kirana" -->

## Resetting the Form

Formisch exposes a top-level `reset` function. Pass the form store to reset it to its initial input.

```svelte showLineNumbers
<Button type="button" variant="outline" onclick={() => reset(form)}>
  Reset
</Button>
```

You can also reset to new initial values, or reset while keeping the user's current input:

```ts showLineNumbers
// Reset to a fresh set of initial values
reset(form, { initialInput: { title: "", description: "" } })

// Sync the baseline to new server data, but keep the user's edits
reset(form, { initialInput: serverData, keepInput: true })
```

## Array Fields

Formisch provides a `<FieldArray />` component and a set of helper functions for managing dynamic array fields. Use it whenever you need to add, remove, or reorder items.

<!-- ::preview item="form-formisch-array" height="700" combinations="svelte/kirana" -->

### Using FieldArray

`<FieldArray />` follows the same `children` snippet as `<Field />`. Its `items` array contains a stable key per item that you should use as the `{#each}` block's key.

```svelte showLineNumbers title="form.svelte"
<script lang="ts">
  import {
    FieldArray,
    Field as FormischField,
    insert,
    remove,
  } from "@formisch/svelte"
</script>

<FieldArray of={form} path={["emails"]}>
  {#snippet children(fieldArray)}
    <FieldGroup sx={styles.options}>
      {#each fieldArray.items as item, index (item)}
        <FormischField of={form} path={["emails", index, "address"]}>
          {#snippet children(field)}
            <!-- ... -->
          {/snippet}
        </FormischField>
      {/each}
    </FieldGroup>
  {/snippet}
</FieldArray>
```

### Array Field Structure

Wrap your array fields in a `<FieldSet />` with a `<FieldLegend />` and `<FieldDescription />`.

```svelte showLineNumbers title="form.svelte"
<FieldSet sx={styles.options}>
  <FieldLegend variant="label">Email Addresses</FieldLegend>
  <FieldDescription>
    Add up to 5 email addresses where we can contact you.
  </FieldDescription>
  <FieldGroup sx={styles.options}><!-- Array items go here --></FieldGroup>
</FieldSet>
```

### Adding Items

Use the `insert` function to add new items to the array. By default new items are appended to the end. You can also pass an `at` index to insert at a specific position.

```svelte showLineNumbers title="form.svelte"
<Button
  type="button"
  variant="outline"
  size="sm"
  onclick={() =>
    insert(form, { path: ["emails"], initialInput: { address: "" } })
  }
  disabled={fieldArray.items.length >= 5}
>
  Add Email Address
</Button>
```

### Removing Items

Use the `remove` function with an `at` index to remove items from the array.

```svelte showLineNumbers title="form.svelte"
{#if fieldArray.items.length > 1}
  <InputGroupAddon align="inline-end">
    <InputGroupButton
      type="button"
      variant="ghost"
      size="icon-xs"
      onclick={() => remove(form, { path: ["emails"], at: index })}
      aria-label={`Remove email ${index + 1}`}
    >
      <XIcon />
    </InputGroupButton>
  </InputGroupAddon>
{/if}
```

Formisch also exposes `move`, `swap`, and `replace` for reordering and replacing items. They follow the same `(form, config)` signature.

### Array Validation

Use Valibot's `array` and pipeline validators to constrain array fields.

```ts showLineNumbers title="form.svelte"
const FormSchema = v.object({
  emails: v.pipe(
    v.array(
      v.object({
        address: v.pipe(
          v.string(),
          v.nonEmpty("Enter an email address."),
          v.email("Enter a valid email address.")
        ),
      })
    ),
    v.minLength(1, "Add at least one email address."),
    v.maxLength(5, "You can add up to 5 email addresses.")
  ),
})
```
