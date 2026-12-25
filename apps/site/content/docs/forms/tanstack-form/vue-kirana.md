---
title: TanStack Form
description: Build forms in Vue using TanStack Form and Zod.
section: forms
keywords: [tanstack form, forms, zod, validation, field, vue]
---

# TanStack Form

This guide explores how to build forms using TanStack Form's Vue adapter. You'll learn to create forms with the `<Field />` component, implement schema validation with Zod, handle errors, and ensure accessibility.

## Demo

We'll start by building the following form. It has a simple text input and a textarea. On submit, we'll validate the form data and display any errors.

> [!NOTE]
> For the purpose of this demo, we have intentionally disabled browser validation to show how schema validation and form errors work in TanStack Form. It is recommended to add basic browser validation in your production code.

<!-- ::preview item="form-tanstack-demo" height="700" combinations="vue/kirana" -->

## Approach

This form leverages TanStack Form for powerful, headless form handling. We'll build our form using the `<Field />` component, which gives you **complete flexibility over the markup and styling**.

- Uses TanStack Form's `useForm` composable for form state management.
- `form.Field` component with a scoped slot for controlled inputs.
- `<Field />` components for building accessible forms.
- Client-side validation using Zod.
- Real-time validation feedback.

## Installation

Install TanStack Form and Zod:

<!-- ::install packages="@tanstack/vue-form zod" -->

Then the components the form is built from:

<!-- ::install exec="kirana-style ui add button card field input input-group" -->

## Anatomy

Here's a basic example of a form using TanStack Form with the `<Field />` component. The field's slot gives you the field: its `state` and its handlers.

```vue showLineNumbers {3-21}
<form @submit.prevent="form.handleSubmit()">
  <FieldGroup>
    <form.Field name="title" v-slot="{ field }">
      <Field :data-invalid="isInvalid(field)">
        <FieldLabel :for="field.name">Bug Title</FieldLabel>
        <Input
          :id="field.name"
          :name="field.name"
          :model-value="field.state.value"
          @blur="field.handleBlur"
          @update:model-value="field.handleChange"
          :aria-invalid="isInvalid(field)"
          placeholder="Login button not working on mobile"
          autocomplete="off"
        />
        <FieldDescription>
          Provide a concise title for your bug report.
        </FieldDescription>
        <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
      </Field>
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

```ts showLineNumbers title="form.vue"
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

Use the `useForm` composable from TanStack Form to create your form instance with Zod validation. A field reads as invalid once it has been touched and its value fails the schema.

```vue showLineNumbers title="form.vue" {10-25}
<script setup lang="ts">
import { useForm } from "@tanstack/vue-form"
import { toast } from "vue-sonner"
import * as z from "zod"

const formSchema = z.object({
  // ...
})

const form = useForm({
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
})

const isInvalid = (field: {
  state: { meta: { isTouched: boolean; isValid: boolean } }
}) => field.state.meta.isTouched && !field.state.meta.isValid
</script>

<template>
  <form @submit.prevent="form.handleSubmit()">
    <!-- ... -->
  </form>
</template>
```

We are using `onSubmit` to validate the form data here. TanStack Form supports other validation modes, which you can read about in the [documentation](https://tanstack.com/form/latest/docs/framework/vue/guides/validation).

### Build the form

We can now build the form using the `form.Field` component from TanStack Form and the `<Field />` component. The toast shows the submitted values with a component of the demo's own, given them through Sonner's `componentProps`.

<!-- ::demo-source item="form-tanstack-demo" title="form.vue" combinations="vue/kirana" -->

<!-- ::demo-source item="form-tanstack-demo" parts="true" combinations="vue/kirana" -->

### Done

That's it. You now have a fully accessible form with client-side validation.

When you submit the form, the `onSubmit` function will be called with the validated form data. If the form data is invalid, TanStack Form will display the errors next to each field.

## Validation

### Client-side Validation

TanStack Form validates your form data using the Zod schema. Validation happens in real-time as the user types.

```ts showLineNumbers title="form.vue" {12-14}
import { useForm } from "@tanstack/vue-form"

const formSchema = z.object({
  // ...
})

const form = useForm({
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
})
```

### Validation Modes

TanStack Form supports different validation strategies through the `validators` option:

| Mode         | Description                          |
| ------------ | ------------------------------------ |
| `"onChange"` | Validation triggers on every change. |
| `"onBlur"`   | Validation triggers on blur.         |
| `"onSubmit"` | Validation triggers on submit.       |

```ts showLineNumbers title="form.vue" {6-10}
const form = useForm({
  defaultValues: {
    title: "",
    description: "",
  },
  validators: {
    onSubmit: formSchema,
    onChange: formSchema,
    onBlur: formSchema,
  },
})
```

## Displaying Errors

Display errors next to the field using `<FieldError />`. For styling and accessibility:

- Add the `data-invalid` attribute to the `<Field />` component.
- Add the `aria-invalid` attribute to the form control such as `<Input />`, `<SelectTrigger />`, `<Checkbox />`, etc.

```vue showLineNumbers title="form.vue" {2,11,13}
<form.Field name="email" v-slot="{ field }">
  <Field :data-invalid="isInvalid(field)">
    <FieldLabel :for="field.name">Email</FieldLabel>
    <Input
      :id="field.name"
      :name="field.name"
      :model-value="field.state.value"
      @blur="field.handleBlur"
      @update:model-value="field.handleChange"
      type="email"
      :aria-invalid="isInvalid(field)"
    />
    <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
  </Field>
</form.Field>
```

## Working with Different Field Types

### Input

- For input fields, bind `field.state.value` and `field.handleChange` to the `<Input />` component's `v-model`, as `:model-value` and `@update:model-value`.
- To show errors, add the `aria-invalid` attribute to the `<Input />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-input" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue" {2,7-10,18}
<form.Field name="username" v-slot="{ field }">
  <Field :data-invalid="isInvalid(field)">
    <FieldLabel for="form-tanstack-input-username">Username</FieldLabel>
    <Input
      id="form-tanstack-input-username"
      :name="field.name"
      :model-value="field.state.value"
      @blur="field.handleBlur"
      @update:model-value="field.handleChange"
      :aria-invalid="isInvalid(field)"
      placeholder="kirana"
      autocomplete="username"
    />
    <FieldDescription>
      This is your public display name. Must be between 3 and 10 characters.
      Must only contain letters, numbers, and underscores.
    </FieldDescription>
    <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
  </Field>
</form.Field>
```

### Textarea

- For textarea fields, bind `field.state.value` and `field.handleChange` to the `<Textarea />` component's `v-model`. Its model may be `undefined`, so pass on an empty string in its place.
- To show errors, add the `aria-invalid` attribute to the `<Textarea />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-textarea" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue"
<script setup lang="ts">
const styles = {
  textarea: css({ minHeight: "120px" }),
}
</script>

<template>
  <form.Field name="about" v-slot="{ field }">
    <Field :data-invalid="isInvalid(field)">
      <FieldLabel for="form-tanstack-textarea-about">More about you</FieldLabel>
      <Textarea
        id="form-tanstack-textarea-about"
        :name="field.name"
        :model-value="field.state.value"
        @blur="field.handleBlur"
        @update:model-value="
          (value: string | undefined) => field.handleChange(value ?? '')
        "
        :aria-invalid="isInvalid(field)"
        placeholder="I'm a software engineer..."
        :sx="styles.textarea"
      />
      <FieldDescription>
        Tell us more about yourself. This will be used to help us personalize
        your experience.
      </FieldDescription>
      <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
    </Field>
  </form.Field>
</template>
```

### Select

- For select components, bind `field.state.value` and `field.handleChange` to the `<Select />` component's `v-model`, as `:model-value` and `@update:model-value`.
- To show errors, add the `aria-invalid` attribute to the `<SelectTrigger />` component and the `data-invalid` attribute to the `<Field />` component.
- Give the `<Select />` its `items`, each value's label, which the trigger shows.

<!-- ::preview item="form-tanstack-select" height="700" combinations="vue/kirana" -->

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
  <form.Field name="language" v-slot="{ field }">
    <Field orientation="responsive" :data-invalid="isInvalid(field)">
      <FieldContent>
        <FieldLabel for="form-tanstack-select-language">
          Spoken Language
        </FieldLabel>
        <FieldDescription>
          For best results, select the language you speak.
        </FieldDescription>
        <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
      </FieldContent>
      <Select
        :items="items"
        :name="field.name"
        :model-value="field.state.value"
        @update:model-value="
          (value) => field.handleChange(typeof value === 'string' ? value : '')
        "
      >
        <SelectTrigger
          id="form-tanstack-select-language"
          :aria-invalid="isInvalid(field)"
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
  </form.Field>
</template>
```

### Checkbox

- For a checkbox, bind `field.state.value` to the `<Checkbox />` component's `checked`, and call `field.handleChange` from its `@update:checked`.
- To show errors, add the `aria-invalid` attribute to the `<Checkbox />` component and the `data-invalid` attribute to the `<Field />` component.
- For checkbox arrays, use `mode="array"` on the `<form.Field />` component and TanStack Form's array helpers, `pushValue` and `removeValue`.
- Remember to add `data-slot="checkbox-group"` to the `<FieldGroup />` component for proper styling and spacing.

<!-- ::preview item="form-tanstack-checkbox" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue"
<script setup lang="ts">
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
  checked: boolean | "indeterminate" | undefined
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

<template>
  <form.Field name="tasks" mode="array" v-slot="{ field }">
    <FieldSet>
      <FieldLegend variant="label">Tasks</FieldLegend>
      <FieldDescription>
        Get notified when tasks you've created have updates.
      </FieldDescription>
      <FieldGroup data-slot="checkbox-group">
        <Field
          v-for="task in tasks"
          :key="task.id"
          orientation="horizontal"
          :data-invalid="isInvalid(field)"
        >
          <Checkbox
            :id="`form-tanstack-checkbox-${task.id}`"
            :name="field.name"
            :aria-invalid="isInvalid(field)"
            :checked="field.state.value.includes(task.id)"
            @update:checked="
              (checked: boolean | 'indeterminate' | undefined) =>
                toggle(field, task.id, checked)
            "
          />
          <FieldLabel
            :for="`form-tanstack-checkbox-${task.id}`"
            :sx="styles.normal"
            >{{ task.label }}</FieldLabel
          >
        </Field>
      </FieldGroup>
      <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
    </FieldSet>
  </form.Field>
</template>
```

### Radio Group

- For radio groups, bind `field.state.value` and `field.handleChange` to the `<RadioGroup />` component's `v-model`.
- To show errors, add the `aria-invalid` attribute to the `<RadioGroupItem />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-radiogroup" height="700" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue" {8-13,20,27}
<form.Field name="plan" v-slot="{ field }">
  <FieldSet>
    <FieldLegend>Plan</FieldLegend>
    <FieldDescription>
      You can upgrade or downgrade your plan at any time.
    </FieldDescription>
    <RadioGroup
      :name="field.name"
      :model-value="field.state.value"
      @update:model-value="
        (value: string | null | undefined) => field.handleChange(value ?? '')
      "
    >
      <FieldLabel
        v-for="plan in plans"
        :key="plan.id"
        :for="`form-tanstack-radiogroup-${plan.id}`"
      >
        <Field orientation="horizontal" :data-invalid="isInvalid(field)">
          <FieldContent>
            <FieldTitle>{{ plan.title }}</FieldTitle>
            <FieldDescription>{{ plan.description }}</FieldDescription>
          </FieldContent>
          <RadioGroupItem
            :value="plan.id"
            :id="`form-tanstack-radiogroup-${plan.id}`"
            :aria-invalid="isInvalid(field)"
          />
        </Field>
      </FieldLabel>
    </RadioGroup>
    <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
  </FieldSet>
</form.Field>
```

### Switch

- For switches, bind `field.state.value` to the `<Switch />` component's `checked`, and call `field.handleChange` from its `@update:checked`.
- To show errors, add the `aria-invalid` attribute to the `<Switch />` component and the `data-invalid` attribute to the `<Field />` component.

<!-- ::preview item="form-tanstack-switch" height="500" combinations="vue/kirana" -->

```vue showLineNumbers title="form.vue" {2,10,15-20}
<form.Field name="twoFactor" v-slot="{ field }">
  <Field orientation="horizontal" :data-invalid="isInvalid(field)">
    <FieldContent>
      <FieldLabel for="form-tanstack-switch-twoFactor">
        Multi-factor authentication
      </FieldLabel>
      <FieldDescription>
        Enable multi-factor authentication to secure your account.
      </FieldDescription>
      <FieldError v-if="isInvalid(field)" :errors="field.state.meta.errors" />
    </FieldContent>
    <Switch
      id="form-tanstack-switch-twoFactor"
      :name="field.name"
      :checked="field.state.value"
      @update:checked="
        (checked: boolean | undefined) => field.handleChange(checked === true)
      "
      :aria-invalid="isInvalid(field)"
    />
  </Field>
</form.Field>
```

### Complex Forms

Here is an example of a more complex form with multiple fields and validation.

<!-- ::preview item="form-tanstack-complex" height="1100" combinations="vue/kirana" -->

## Resetting the Form

Use `form.reset()` to reset the form to its default values.

```vue showLineNumbers
<Button type="button" variant="outline" @click="form.reset()">Reset</Button>
```

## Array Fields

TanStack Form provides powerful array field management with `mode="array"`. This allows you to dynamically add, remove, and update array items with full validation support.

<!-- ::preview item="form-tanstack-array" height="700" combinations="vue/kirana" -->

This example demonstrates managing multiple email addresses with array fields. Users can add up to 5 email addresses, remove individual addresses, and each address is validated independently.

### Array Field Structure

Use `mode="array"` on the parent field to enable array field management.

```vue showLineNumbers title="form.vue" {1,7-9}
<form.Field name="emails" mode="array" v-slot="{ field }">
  <FieldSet>
    <FieldLegend variant="label">Email Addresses</FieldLegend>
    <FieldDescription>
      Add up to 5 email addresses where we can contact you.
    </FieldDescription>
    <FieldGroup>
      <!-- A nested field for each array item -->
    </FieldGroup>
  </FieldSet>
</form.Field>
```

### Nested Fields

Access individual array items using bracket notation: `fieldName[index].propertyName`. Name the nested field's slot prop apart from the parent's (`v-slot="{ field: subField }"`). This example uses `InputGroup` to display the remove button inline with the input.

```vue showLineNumbers title="form.vue"
<form.Field
  v-for="(_, index) in field.state.value"
  :key="index"
  :name="`emails[${index}].address`"
  v-slot="{ field: subField }"
>
  <Field orientation="horizontal" :data-invalid="isInvalid(subField)">
    <FieldContent>
      <InputGroup>
        <InputGroupInput
          :id="`form-tanstack-array-email-${index}`"
          :name="subField.name"
          :model-value="subField.state.value"
          @blur="subField.handleBlur"
          @update:model-value="subField.handleChange"
          :aria-invalid="isInvalid(subField)"
          placeholder="name@example.com"
          type="email"
        />
        <InputGroupAddon v-if="field.state.value.length > 1" align="inline-end">
          <InputGroupButton
            type="button"
            variant="ghost"
            size="icon-xs"
            @click="field.removeValue(index)"
            :aria-label="`Remove email ${index + 1}`"
          >
            <XIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <FieldError
        v-if="isInvalid(subField)"
        :errors="subField.state.meta.errors"
      />
    </FieldContent>
  </Field>
</form.Field>
```

### Adding Items

Use `field.pushValue(item)` to add items to an array field. You can disable the button when the array reaches its maximum length.

```vue showLineNumbers title="form.vue"
<Button
  type="button"
  variant="outline"
  size="sm"
  @click="field.pushValue({ address: '' })"
  :disabled="field.state.value.length >= 5"
>
  Add Email Address
</Button>
```

### Removing Items

Use `field.removeValue(index)` to remove items from an array field. You can conditionally show the remove button only when there's more than one item.

```vue showLineNumbers title="form.vue"
<InputGroupButton
  v-if="field.state.value.length > 1"
  @click="field.removeValue(index)"
  :aria-label="`Remove email ${index + 1}`"
>
  <XIcon />
</InputGroupButton>
```

### Array Validation

Validate array fields using Zod's array methods.

```ts showLineNumbers title="form.vue"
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
