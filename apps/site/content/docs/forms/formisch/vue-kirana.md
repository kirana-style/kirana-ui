---
title: Formisch
description: Build forms in Vue using Formisch and Valibot.
section: forms
keywords: [formisch, forms, valibot, validation, field, vue]
---

# Formisch

This guide covers building forms with [Formisch](https://formisch.dev), the lightweight, schema-first, and fully type-safe form library, with its Vue adapter. We'll create forms with the `<Field />` component, validate them with Valibot schemas, handle errors, and ensure accessibility.

## Demo

We'll build the following form. It has a simple text input and a textarea. On submit, we'll validate the form data and display any errors.

> [!NOTE]
> For the purpose of this demo, we have intentionally disabled browser validation to show how schema validation and form errors work in Formisch. It is recommended to add basic browser validation in your production code.

<!-- ::preview item="form-formisch-demo" height="700" combinations="vue/kirana" -->

## Approach

This form leverages Formisch for headless, schema-first form handling. We'll build our form using the `<Field />` component, which gives you **complete flexibility over the markup and styling**.

- Uses Formisch's `useForm` composable for form state management.
- `<Form />` component to wrap the native `<form>` element with submit handling.
- `<Field />` component with a scoped slot for controlled inputs.
- Schema validation using [Valibot](https://valibot.dev).
- Type-safe field paths inferred from the schema.

## Form Methods

Formisch exposes form operations as **top-level functions** rather than methods on a form object. Import only what you need:

```ts
import { getInput, insert, reset, submit } from "@formisch/vue"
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

This design keeps the API flexible and consistent across all methods. See the [full methods reference](https://formisch.dev/vue/guides/form-methods) for details.

## Installation

Install Formisch and Valibot:

<!-- ::install packages="@formisch/vue valibot" -->

Then the components the form is built from:

<!-- ::install exec="kirana-style ui add button card field input input-group" -->

## Anatomy

Here's a basic example of a form using the `<Field />` component from Formisch and Kirana UI's `<Field />` component. The field's slot gives you the field store.

```vue showLineNumbers {3-15}
<Form :of="form" :on-submit="handleSubmit">
  <FieldGroup>
    <FormischField :of="form" :path="['title']" v-slot="field">
      <Field :data-invalid="field.errors !== null">
        <FieldLabel for="form-title">Bug Title</FieldLabel>
        <Input
          v-bind="field.props"
          id="form-title"
          v-model="field.input"
          :aria-invalid="field.errors !== null"
          placeholder="Login button not working on mobile"
          autocomplete="off"
        />
        <FieldDescription>
          Provide a concise title for your bug report.
        </FieldDescription>
        <FieldError v-if="field.errors" :errors="messages(field.errors)" />
      </Field>
    </FormischField>
  </FieldGroup>
</Form>
```

> [!NOTE]
> Formisch ships its own `Field` component. To avoid a name clash with Kirana UI's `Field`, the examples below import the Formisch one as `FormischField` and keep Kirana UI's `Field` under its original name. Formisch's errors are strings: `messages` maps them to the `{ message }` objects `<FieldError />` takes.

## Form

### Create a form schema

We'll start by defining the shape of our form using a Valibot schema. Formisch infers all input and output types directly from this schema.

```ts showLineNumbers title="form.vue"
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

Next, we'll use the `useForm` composable from Formisch to create our form instance. The schema is passed directly to `useForm`: there is no resolver step.

```vue showLineNumbers title="form.vue"
<script setup lang="ts">
import { Form, Field as FormischField, useForm } from "@formisch/vue"
import type { SubmitHandler } from "@formisch/vue"
import * as v from "valibot"

const FormSchema = v.object({
  // ...
})

const form = useForm({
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

<template>
  <Form :of="form" :on-submit="handleSubmit">
    <!-- Build the form here -->
  </Form>
</template>
```

The `<Form />` component wraps a native `<form>` element. It prevents the browser's submission, runs validation, and only calls the submit handler when the data is valid. The `output` you receive is fully typed from the schema. The handler is bound as the form's `onSubmit` prop, `:on-submit`, as `@submit` binds it too: with TypeScript's `exactOptionalPropertyTypes` on, Vue's type check reads `@submit` on Formisch's generic `<Form />` as `never`.

### Build the form

We can now build the form using the `<Field />` component from Formisch and Kirana UI's `<Field />` component. The toast shows the submitted values with a component of the demo's own, given them through Sonner's `componentProps`.

<!-- ::demo-source item="form-formisch-demo" title="form.vue" combinations="vue/kirana" -->

<!-- ::demo-source item="form-formisch-demo" parts="true" combinations="vue/kirana" -->

### Done

That's it. You now have a fully accessible form with client-side validation.

When you submit the form, the `handleSubmit` function will be called with the validated form data. If the form data is invalid, Formisch will populate `field.errors` for each invalid field and the UI will display them.

## Validation

### Client-side Validation

Formisch validates your form data using the Valibot schema you pass to `useForm`. There is no resolver: the schema is the single source of truth for both runtime validation and static types.

```ts showLineNumbers title="form.vue"
import { useForm } from "@formisch/vue"

const FormSchema = v.object({
  title: v.string(),
  description: v.optional(v.string()),
})

const form = useForm({
  schema: FormSchema,
  initialInput: {
    title: "",
    description: "",
  },
})
```

### Validation Modes

Formisch separates the **first** validation from **subsequent** validations. You configure them with the `validate` and `revalidate` options on `useForm`.

```ts showLineNumbers title="form.vue" {3-4}
const form = useForm({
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

```vue showLineNumbers title="form.vue" {2,9,11}
<FormischField :of="form" :path="['email']" v-slot="field">
  <Field :data-invalid="field.errors !== null">
    <FieldLabel for="form-email">Email</FieldLabel>
    <Input
      v-bind="field.props"
      id="form-email"
      v-model="field.input"
      type="email"
      :aria-invalid="field.errors !== null"
    />
    <FieldError v-if="field.errors" :errors="messages(field.errors)" />
  </Field>
</FormischField>
```

## Working with Different Field Types

Formisch exposes two ways to bind a field to an element:

- **Native HTML elements** (like `<Input />` and `<Textarea />`): bind `field.props` with `v-bind` and the value with `v-model="field.input"`. Formisch wires up `name`, the element's ref, and its change, blur and focus handlers for you.
- **Component-library inputs** (like `<Select />`, `<Checkbox />`, `<RadioGroup />`, `<Switch />`): read the value from `field.input` and set `field.input` to update it.

### Input

- For input fields, bind `field.props` with `v-bind` and `field.input` with `v-model`.
- To show errors, add the `aria-invalid` attribute to the `<Input />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-input" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue" {4-9}
<FormischField :of="form" :path="['username']" v-slot="field">
  <Field :data-invalid="field.errors !== null">
    <FieldLabel for="form-username">Username</FieldLabel>
    <Input
      v-bind="field.props"
      id="form-username"
      v-model="field.input"
      :aria-invalid="field.errors !== null"
    />
    <FieldError v-if="field.errors" :errors="messages(field.errors)" />
  </Field>
</FormischField>
```

### Textarea

- For textarea fields, bind `field.props` with `v-bind` and `field.input` with `v-model`.
- To show errors, add the `aria-invalid` attribute to the `<Textarea />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-textarea" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue"
<script setup lang="ts">
const styles = {
  about: css({ minHeight: { "*": null, base: "120px" } }),
}
</script>

<template>
  <FormischField :of="form" :path="['about']" v-slot="field">
    <Field :data-invalid="field.errors !== null">
      <FieldLabel for="form-about">More about you</FieldLabel>
      <Textarea
        v-bind="field.props"
        id="form-about"
        v-model="field.input"
        :aria-invalid="field.errors !== null"
        placeholder="I'm a software engineer..."
        :sx="styles.about"
      />
      <FieldDescription>
        Tell us more about yourself. This will be used to help us personalize
        your experience.
      </FieldDescription>
      <FieldError v-if="field.errors" :errors="messages(field.errors)" />
    </Field>
  </FormischField>
</template>
```

### Select

- For select components, bind `field.input` to the `<Select />` component's `v-model`: `:model-value`, and set `field.input` from `@update:model-value`.
- To show errors, add the `aria-invalid` attribute to the `<SelectTrigger />` component and the `data-invalid` attribute to the `<Field />` component.
- Give the `<Select />` its `items`, each value's label, which the trigger shows.

<!-- ::preview item="form-formisch-select" height="500" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue"
<script setup lang="ts">
const styles = {
  trigger: css({ minWidth: "120px" }),
}

// What the trigger shows for each value: the select reads it from `items`.
const items = [
  { label: "Auto", value: "auto" },
  { label: "English", value: "en" },
]
</script>

<template>
  <FormischField :of="form" :path="['language']" v-slot="field">
    <Field orientation="responsive" :data-invalid="field.errors !== null">
      <FieldContent>
        <FieldLabel for="form-language">Spoken Language</FieldLabel>
        <FieldDescription>
          For best results, select the language you speak.
        </FieldDescription>
        <FieldError v-if="field.errors" :errors="messages(field.errors)" />
      </FieldContent>
      <Select
        :items="items"
        :model-value="field.input ?? ''"
        @update:model-value="
          (value) => (field.input = typeof value === 'string' ? value : '')
        "
      >
        <SelectTrigger
          id="form-language"
          :aria-invalid="field.errors !== null"
          :sx="styles.trigger"
        >
          <SelectValue placeholder="Select" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="auto">Auto</SelectItem>
          <SelectItem value="en">English</SelectItem>
        </SelectContent>
      </Select>
    </Field>
  </FormischField>
</template>
```

### Checkbox

- For a single checkbox, bind `field.input` to the `<Checkbox />` component's `checked`, and set `field.input` from its `@update:checked`.
- For checkbox arrays, give `field.input` a new array with the value added or taken out.
- To show errors, add the `aria-invalid` attribute to the `<Checkbox />` component and the `data-invalid` attribute to the `<Field />` component.
- Remember to add `data-slot="checkbox-group"` to the `<FieldGroup />` component for proper styling and spacing.

<!-- ::preview item="form-formisch-checkbox" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue"
<script setup lang="ts">
const styles = {
  normal: css({ fontWeight: { "*": null, base: fontWeight.normal } }),
}

/** `list` with `id` in it once its box is checked, and without it once it is not. */
const toggled = (
  list: readonly string[],
  id: string,
  checked: boolean | "indeterminate" | undefined
) => (checked === true ? [...list, id] : list.filter((value) => value !== id))
</script>

<template>
  <FormischField :of="form" :path="['tasks']" v-slot="field">
    <FieldSet :data-invalid="field.errors !== null">
      <FieldLegend variant="label">Tasks</FieldLegend>
      <FieldDescription>
        Get notified when tasks you've created have updates.
      </FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        <Field
          v-for="task in tasks"
          :key="task.id"
          orientation="horizontal"
          :data-invalid="field.errors !== null"
        >
          <Checkbox
            :id="`form-checkbox-${task.id}`"
            :aria-invalid="field.errors !== null"
            :checked="(field.input ?? []).includes(task.id)"
            @update:checked="
              (checked: boolean | 'indeterminate' | undefined) =>
                (field.input = toggled(field.input ?? [], task.id, checked))
            "
          />
          <FieldLabel :for="`form-checkbox-${task.id}`" :sx="styles.normal">{{
            task.label
          }}</FieldLabel>
        </Field>
      </FieldGroup>
      <FieldError v-if="field.errors" :errors="messages(field.errors)" />
    </FieldSet>
  </FormischField>
</template>
```

### Radio Group

- For radio groups, bind `field.input` to the `<RadioGroup />` component's `v-model`: `:model-value`, and set `field.input` from `@update:model-value`.
- To show errors, add the `aria-invalid` attribute to the `<RadioGroupItem />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-radiogroup" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue"
<FormischField :of="form" :path="['plan']" v-slot="field">
  <FieldSet :data-invalid="field.errors !== null">
    <FieldLegend>Plan</FieldLegend>
    <FieldDescription>
      You can upgrade or downgrade your plan at any time.
    </FieldDescription>
    <RadioGroup
      :model-value="field.input ?? ''"
      @update:model-value="
        (value: string | null | undefined) => (field.input = value ?? '')
      "
    >
      <FieldLabel
        v-for="plan in plans"
        :key="plan.id"
        :for="`form-radiogroup-${plan.id}`"
      >
        <Field orientation="horizontal" :data-invalid="field.errors !== null">
          <FieldContent>
            <FieldTitle>{{ plan.title }}</FieldTitle>
            <FieldDescription>{{ plan.description }}</FieldDescription>
          </FieldContent>
          <RadioGroupItem
            :value="plan.id"
            :id="`form-radiogroup-${plan.id}`"
            :aria-invalid="field.errors !== null"
          />
        </Field>
      </FieldLabel>
    </RadioGroup>
    <FieldError v-if="field.errors" :errors="messages(field.errors)" />
  </FieldSet>
</FormischField>
```

### Switch

- For switches, bind `field.input` to the `<Switch />` component's `checked`, and set `field.input` from its `@update:checked`.
- To show errors, add the `aria-invalid` attribute to the `<Switch />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-formisch-switch" height="500" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue"
<FormischField :of="form" :path="['twoFactor']" v-slot="field">
  <Field orientation="horizontal" :data-invalid="field.errors !== null">
    <FieldContent>
      <FieldLabel for="form-twoFactor">Multi-factor authentication</FieldLabel>
      <FieldDescription>
        Enable multi-factor authentication to secure your account.
      </FieldDescription>
      <FieldError v-if="field.errors" :errors="messages(field.errors)" />
    </FieldContent>
    <Switch
      id="form-twoFactor"
      :checked="field.input ?? false"
      @update:checked="
        (checked: boolean | undefined) => (field.input = checked === true)
      "
      :aria-invalid="field.errors !== null"
    />
  </Field>
</FormischField>
```

### Complex Forms

Here is an example of a more complex form with multiple fields and validation.

<!-- ::preview item="form-formisch-complex" height="1300" combinations="vue/kirana" -->

## Resetting the Form

Formisch exposes a top-level `reset` function. Pass the form store to reset it to its initial input.

```vue showLineNumbers
<Button type="button" variant="outline" @click="reset(form)">Reset</Button>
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

<!-- ::preview item="form-formisch-array" height="700" combinations="vue/kirana" -->

### Using FieldArray

`<FieldArray />` follows the same scoped slot as `<Field />`. Its `items` array contains a stable key per item that you should use as the `v-for` key.

```vue showLineNumbers title="form.vue"
<script setup lang="ts">
import {
  FieldArray,
  Field as FormischField,
  insert,
  remove,
} from "@formisch/vue"
</script>

<template>
  <FieldArray :of="form" :path="['emails']" v-slot="fieldArray">
    <FieldGroup :sx="styles.options">
      <FormischField
        v-for="(item, index) in fieldArray.items"
        :key="item"
        :of="form"
        :path="['emails', index, 'address']"
        v-slot="field"
      >
        <!-- ... -->
      </FormischField>
    </FieldGroup>
  </FieldArray>
</template>
```

### Array Field Structure

Wrap your array fields in a `<FieldSet />` with a `<FieldLegend />` and `<FieldDescription />`.

```vue showLineNumbers title="form.vue"
<FieldSet :sx="styles.options">
  <FieldLegend variant="label">Email Addresses</FieldLegend>
  <FieldDescription>
    Add up to 5 email addresses where we can contact you.
  </FieldDescription>
  <FieldGroup :sx="styles.options"><!-- Array items go here --></FieldGroup>
</FieldSet>
```

### Adding Items

Use the `insert` function to add new items to the array. By default new items are appended to the end. You can also pass an `at` index to insert at a specific position.

```vue showLineNumbers title="form.vue"
<Button
  type="button"
  variant="outline"
  size="sm"
  @click="insert(form, { path: ['emails'], initialInput: { address: '' } })"
  :disabled="fieldArray.items.length >= 5"
>
  Add Email Address
</Button>
```

### Removing Items

Use the `remove` function with an `at` index to remove items from the array.

```vue showLineNumbers title="form.vue"
<InputGroupAddon v-if="fieldArray.items.length > 1" align="inline-end">
  <InputGroupButton
    type="button"
    variant="ghost"
    size="icon-xs"
    @click="remove(form, { path: ['emails'], at: index })"
    :aria-label="`Remove email ${index + 1}`"
  >
    <XIcon />
  </InputGroupButton>
</InputGroupAddon>
```

Formisch also exposes `move`, `swap`, and `replace` for reordering and replacing items. They follow the same `(form, config)` signature.

### Array Validation

Use Valibot's `array` and pipeline validators to constrain array fields.

```ts showLineNumbers title="form.vue"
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
