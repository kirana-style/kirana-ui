---
title: TanStack Form
description: Build forms in Angular using TanStack Form and Zod.
section: forms
keywords: [tanstack form, forms, zod, validation, field, angular]
---

# TanStack Form

This guide explores how to build forms using TanStack Form's Angular adapter. You'll learn to create forms with the `kuiField` directive, implement schema validation with Zod, handle errors, and ensure accessibility.

## Demo

We'll start by building the following form. It has a simple text input and a textarea. On submit, we'll validate the form data and display any errors.

> [!NOTE]
> For the purpose of this demo, we have intentionally disabled browser validation to show how schema validation and form errors work in TanStack Form. It is recommended to add basic browser validation in your production code.

<!-- ::preview item="form-tanstack-demo" height="700" combinations="angular/kirana" -->

## Approach

This form leverages TanStack Form for powerful, headless form handling. We'll build our form using the `kuiField` directive, which gives you **complete flexibility over the markup and styling**.

- Uses TanStack Form's `injectForm` function for form state management.
- The `[tanstackField]` directive, its field exported as `field` (`#title="field"`), for controlled inputs.
- `kuiField` directives for building accessible forms.
- Client-side validation using Zod.
- Real-time validation feedback.

## Installation

Install TanStack Form and Zod:

<!-- ::install packages="@tanstack/angular-form zod" -->

Then the components the form is built from:

<!-- ::install exec="kirana-style ui add button card field input input-group" -->

## Anatomy

Here's a basic example of a form using TanStack Form with the `kuiField` directive. The field's API is `title.api`: its `state` and its handlers.

```html showLineNumbers {3-22}
<form (submit)="submit($event)">
  <div kuiFieldGroup>
    <ng-container [tanstackField]="form" name="title" #title="field">
      <div kuiField [attr.data-invalid]="isInvalid(title.api) ? 'true' : null">
        <label kuiFieldLabel [attr.for]="title.api.name">Bug Title</label>
        <input
          kuiInput
          [id]="title.api.name"
          [name]="title.api.name"
          [value]="title.api.state.value"
          (blur)="title.api.handleBlur()"
          (input)="title.api.handleChange($any($event.target).value)"
          [attr.aria-invalid]="isInvalid(title.api) ? 'true' : null"
          placeholder="Login button not working on mobile"
          autocomplete="off"
        />
        <p kuiFieldDescription>Provide a concise title for your bug report.</p>
        @if (isInvalid(title.api)) {
          <div kuiFieldError [errors]="title.api.state.meta.errors"></div>
        }
      </div>
    </ng-container>
  </div>
  <button kuiButton type="submit">Submit</button>
</form>
```

## Form

### Create a schema

We'll start by defining the shape of our form using a Zod schema.

> [!NOTE]
> This example uses Zod 4 for schema validation. TanStack Form integrates seamlessly with Zod and other Standard Schema validation libraries through its validators API.

```ts showLineNumbers title="form.ts"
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

Use the `injectForm` function from TanStack Form to create your form instance with Zod validation, in the component's injection context.

```ts showLineNumbers title="form.ts" {14-25}
import { Component } from "@angular/core"
import { TanStackField, injectForm } from "@tanstack/angular-form"
import { toast } from "ngx-sonner"
import * as z from "zod"

const formSchema = z.object({
  // ...
})

@Component({
  selector: "bug-report-form",
  imports: [TanStackField /* and the form's parts */],
  template: `<form (submit)="submit($event)"><!-- ... --></form>`,
})
export class BugReportForm {
  protected readonly form = injectForm({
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

  protected isInvalid(field: {
    state: { meta: { isTouched: boolean; isValid: boolean } }
  }) {
    return field.state.meta.isTouched && !field.state.meta.isValid
  }

  protected submit(event: SubmitEvent) {
    event.preventDefault()
    void this.form.handleSubmit()
  }
}
```

We are using `onSubmit` to validate the form data here. TanStack Form supports other validation modes, which you can read about in the [documentation](https://tanstack.com/form/latest/docs/framework/angular/guides/validation).

### Build the form

We can now build the form using the `[tanstackField]` directive from TanStack Form and the `kuiField` directive. The toast shows the submitted values with a component of the demo's own, which `ngx-sonner` gives no inputs: it reads them from its toast's `inputs` through `ToastRef`.

<!-- ::demo-source item="form-tanstack-demo" title="form.ts" combinations="angular/kirana" -->

<!-- ::demo-source item="form-tanstack-demo" parts="true" combinations="angular/kirana" -->

### Done

That's it. You now have a fully accessible form with client-side validation.

When you submit the form, the `onSubmit` function will be called with the validated form data. If the form data is invalid, TanStack Form will display the errors next to each field.

## Validation

### Client-side Validation

TanStack Form validates your form data using the Zod schema. Validation happens in real-time as the user types.

```ts showLineNumbers title="form.ts" {6-8}
protected readonly form = injectForm({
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

```ts showLineNumbers title="form.ts" {6-10}
protected readonly form = injectForm({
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

Display errors next to the field using `kuiFieldError`. For styling and accessibility:

- Add the `data-invalid` attribute to the `kuiField` element.
- Add the `aria-invalid` attribute to the form control such as `kuiInput`, `kuiSelectTrigger`, `kuiCheckbox`, etc.

```html showLineNumbers title="form.ts"
<ng-container [tanstackField]="form" name="email" #email="field">
  <div kuiField [attr.data-invalid]="isInvalid(email.api) ? 'true' : null">
    <label kuiFieldLabel [attr.for]="email.api.name">Email</label>
    <input
      kuiInput
      [id]="email.api.name"
      [name]="email.api.name"
      [value]="email.api.state.value"
      (blur)="email.api.handleBlur()"
      (input)="email.api.handleChange($any($event.target).value)"
      type="email"
      [attr.aria-invalid]="isInvalid(email.api) ? 'true' : null"
    />
    @if (isInvalid(email.api)) {
    <div kuiFieldError [errors]="email.api.state.meta.errors"></div>
    }
  </div>
</ng-container>
```

## Working with Different Field Types

Name a field's template reference apart from the component's own members (`#tasksField="field"` beside a `tasks` list): the template reads the reference first.

### Input

- For input fields, bind `field.api.state.value` to the `kuiInput` element's `[value]`, and call `field.api.handleChange` from its `(input)`.
- To show errors, add the `aria-invalid` attribute to the `kuiInput` element and the `data-invalid` attribute to the `kuiField` element.

<!-- ::preview item="form-tanstack-input" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container [tanstackField]="form" name="username" #usernameField="field">
  <div
    kuiField
    [attr.data-invalid]="isInvalid(usernameField.api) ? 'true' : null"
  >
    <label kuiFieldLabel for="form-tanstack-input-username">Username</label>
    <input
      kuiInput
      id="form-tanstack-input-username"
      [name]="usernameField.api.name"
      [value]="usernameField.api.state.value"
      (blur)="usernameField.api.handleBlur()"
      (input)="usernameField.api.handleChange($any($event.target).value)"
      [attr.aria-invalid]="isInvalid(usernameField.api) ? 'true' : null"
      placeholder="kirana"
      autocomplete="username"
    />
    <p kuiFieldDescription>
      This is your public display name. Must be between 3 and 10 characters.
      Must only contain letters, numbers, and underscores.
    </p>
    @if (isInvalid(usernameField.api)) {
    <div kuiFieldError [errors]="usernameField.api.state.meta.errors"></div>
    }
  </div>
</ng-container>
```

### Textarea

- For textarea fields, bind `field.api.state.value` to the `kuiTextarea` element's `[value]`, and call `field.api.handleChange` from its `(input)`.
- To show errors, add the `aria-invalid` attribute to the `kuiTextarea` element and the `data-invalid` attribute to the `kuiField` element.

<!-- ::preview item="form-tanstack-textarea" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container [tanstackField]="form" name="about" #aboutField="field">
  <div kuiField [attr.data-invalid]="isInvalid(aboutField.api) ? 'true' : null">
    <label kuiFieldLabel for="form-tanstack-textarea-about">
      More about you
    </label>
    <textarea
      kuiTextarea
      id="form-tanstack-textarea-about"
      [name]="aboutField.api.name"
      [value]="aboutField.api.state.value"
      (blur)="aboutField.api.handleBlur()"
      (input)="aboutField.api.handleChange($any($event.target).value)"
      [attr.aria-invalid]="isInvalid(aboutField.api) ? 'true' : null"
      placeholder="I'm a software engineer..."
      [sx]="styles.textarea"
    ></textarea>
    <p kuiFieldDescription>
      Tell us more about yourself. This will be used to help us personalize your
      experience.
    </p>
    @if (isInvalid(aboutField.api)) {
    <div kuiFieldError [errors]="aboutField.api.state.meta.errors"></div>
    }
  </div>
</ng-container>
```

### Select

- For select components, bind `field.api.state.value` to the `kuiSelect` root's `[value]`, and call `field.api.handleChange` from its `(valueChange)`, which gives the chosen value.
- To show errors, add the `aria-invalid` attribute to the `kuiSelectTrigger` element and the `data-invalid` attribute to the `kuiField` element.
- Give the `kuiSelect` root its `[items]`, each value's label, which the trigger shows.

<!-- ::preview item="form-tanstack-select" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container [tanstackField]="form" name="language" #languageField="field">
  <div
    kuiField
    orientation="responsive"
    [attr.data-invalid]="isInvalid(languageField.api) ? 'true' : null"
  >
    <div kuiFieldContent>
      <label kuiFieldLabel for="form-tanstack-select-language">
        Spoken Language
      </label>
      <p kuiFieldDescription>
        For best results, select the language you speak.
      </p>
      @if (isInvalid(languageField.api)) {
      <div kuiFieldError [errors]="languageField.api.state.meta.errors"></div>
      }
    </div>
    <ng-container
      kuiSelect
      [items]="items"
      [value]="languageField.api.state.value"
      (valueChange)="languageField.api.handleChange(text($event))"
    >
      <button
        kuiSelectTrigger
        id="form-tanstack-select-language"
        [attr.aria-invalid]="isInvalid(languageField.api) ? 'true' : null"
        [sx]="styles.trigger"
      >
        <span kuiSelectValue placeholder="Select"></span>
      </button>
      <div kuiSelectContent>
        <div kuiSelectItem value="auto">Auto</div>
        <div kuiSelectItem value="en">English</div>
      </div>
    </ng-container>
  </div>
</ng-container>
```

`text` gives the field the chosen value as its text:

```ts showLineNumbers title="form.ts"
protected text(value: unknown) {
  return typeof value === "string" ? value : ""
}
```

### Checkbox

- For a checkbox, bind `field.api.state.value` to the `kuiCheckbox` element's `[checked]`, and call `field.api.handleChange` from its `(checkedChange)`.
- To show errors, bind the `kuiCheckbox` element's `[aria-invalid]` and add the `data-invalid` attribute to the `kuiField` element.
- For checkbox arrays, add `mode="array"` to the `[tanstackField]` element and use TanStack Form's array helpers, `pushValue` and `removeValue`.
- Remember to add `data-slot="checkbox-group"` to the `kuiFieldGroup` element for proper styling and spacing.

<!-- ::preview item="form-tanstack-checkbox" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container
  [tanstackField]="form"
  name="tasks"
  mode="array"
  #tasksField="field"
>
  <fieldset kuiFieldSet>
    <legend kuiFieldLegend variant="label">Tasks</legend>
    <p kuiFieldDescription>
      Get notified when tasks you've created have updates.
    </p>
    <div kuiFieldGroup data-slot="checkbox-group">
      @for (task of tasks; track task.id) {
      <div
        kuiField
        orientation="horizontal"
        [attr.data-invalid]="isInvalid(tasksField.api) ? 'true' : null"
      >
        <span
          kuiCheckbox
          [id]="'form-tanstack-checkbox-' + task.id"
          [aria-invalid]="isInvalid(tasksField.api) ? true : undefined"
          [checked]="tasksField.api.state.value.includes(task.id)"
          (checkedChange)="toggle(tasksField.api, task.id, $event)"
        ></span>
        <label
          kuiFieldLabel
          [attr.for]="'form-tanstack-checkbox-' + task.id"
          [sx]="styles.normal"
          >{{ task.label }}</label
        >
      </div>
      }
    </div>
    @if (isInvalid(tasksField.api)) {
    <div kuiFieldError [errors]="tasksField.api.state.meta.errors"></div>
    }
  </fieldset>
</ng-container>
```

```ts showLineNumbers title="form.ts"
/** The list field with `id` added when its box is checked, and taken out when it is not. */
protected toggle(
  field: {
    state: { value: string[] }
    pushValue: (value: string) => void
    removeValue: (index: number) => unknown
  },
  id: string,
  checked: boolean
) {
  if (checked) {
    field.pushValue(id)
  } else {
    const index = field.state.value.indexOf(id)
    if (index > -1) {
      field.removeValue(index)
    }
  }
}
```

### Radio Group

- For radio groups, bind `field.api.state.value` to the `kuiRadioGroup` element's `[value]`, and call `field.api.handleChange` from its `(valueChange)`.
- To show errors, bind the `kuiRadioGroupItem` element's `[aria-invalid]` and add the `data-invalid` attribute to the `kuiField` element.

<!-- ::preview item="form-tanstack-radiogroup" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container [tanstackField]="form" name="plan" #planField="field">
  <fieldset kuiFieldSet>
    <legend kuiFieldLegend>Plan</legend>
    <p kuiFieldDescription>
      You can upgrade or downgrade your plan at any time.
    </p>
    <div
      kuiRadioGroup
      [value]="planField.api.state.value"
      (valueChange)="planField.api.handleChange(text($event))"
    >
      @for (plan of plans; track plan.id) {
      <label kuiFieldLabel [attr.for]="'form-tanstack-radiogroup-' + plan.id">
        <div
          kuiField
          orientation="horizontal"
          [attr.data-invalid]="isInvalid(planField.api) ? 'true' : null"
        >
          <div kuiFieldContent>
            <div kuiFieldTitle>{{ plan.title }}</div>
            <p kuiFieldDescription>{{ plan.description }}</p>
          </div>
          <span
            kuiRadioGroupItem
            [value]="plan.id"
            [id]="'form-tanstack-radiogroup-' + plan.id"
            [aria-invalid]="isInvalid(planField.api) ? true : undefined"
          ></span>
        </div>
      </label>
      }
    </div>
    @if (isInvalid(planField.api)) {
    <div kuiFieldError [errors]="planField.api.state.meta.errors"></div>
    }
  </fieldset>
</ng-container>
```

### Switch

- For switches, bind `field.api.state.value` to the `kuiSwitch` element's `[checked]`, and call `field.api.handleChange` from its `(checkedChange)`.
- To show errors, bind the `kuiSwitch` element's `[aria-invalid]` and add the `data-invalid` attribute to the `kuiField` element.

<!-- ::preview item="form-tanstack-switch" height="500" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container [tanstackField]="form" name="twoFactor" #twoFactorField="field">
  <div
    kuiField
    orientation="horizontal"
    [attr.data-invalid]="isInvalid(twoFactorField.api) ? 'true' : null"
  >
    <div kuiFieldContent>
      <label kuiFieldLabel for="form-tanstack-switch-twoFactor">
        Multi-factor authentication
      </label>
      <p kuiFieldDescription>
        Enable multi-factor authentication to secure your account.
      </p>
      @if (isInvalid(twoFactorField.api)) {
      <div kuiFieldError [errors]="twoFactorField.api.state.meta.errors"></div>
      }
    </div>
    <span
      kuiSwitch
      id="form-tanstack-switch-twoFactor"
      [checked]="twoFactorField.api.state.value"
      (checkedChange)="twoFactorField.api.handleChange($event)"
      [aria-invalid]="isInvalid(twoFactorField.api) ? true : undefined"
    ></span>
  </div>
</ng-container>
```

### Complex Forms

Here is an example of a more complex form with multiple fields and validation.

<!-- ::preview item="form-tanstack-complex" height="1100" combinations="angular/kirana" -->

## Resetting the Form

Use `form.reset()` to reset the form to its default values.

```html showLineNumbers
<button kuiButton variant="outline" (click)="form.reset()">Reset</button>
```

## Array Fields

TanStack Form provides powerful array field management with `mode="array"`. This allows you to dynamically add, remove, and update array items with full validation support.

<!-- ::preview item="form-tanstack-array" height="700" combinations="angular/kirana" -->

This example demonstrates managing multiple email addresses with array fields. Users can add up to 5 email addresses, remove individual addresses, and each address is validated independently.

### Array Field Structure

Add `mode="array"` to the parent field to enable array field management.

```html showLineNumbers title="form.ts"
<ng-container
  [tanstackField]="form"
  name="emails"
  mode="array"
  #emailsField="field"
>
  <fieldset kuiFieldSet>
    <legend kuiFieldLegend variant="label">Email Addresses</legend>
    <p kuiFieldDescription>
      Add up to 5 email addresses where we can contact you.
    </p>
    <div kuiFieldGroup>
      @for (email of emailsField.api.state.value; track $index) {
      <!-- A nested field for each array item -->
      }
    </div>
  </fieldset>
</ng-container>
```

### Nested Fields

Access individual array items using bracket notation: `fieldName[index].propertyName`. A name the template builds is a `string`, where `name` takes one of the form's field names, so a method of the component gives it as the field's name type (`as const`). This example uses `kuiInputGroup` to display the remove button inline with the input.

```ts showLineNumbers title="form.ts"
protected addressOf(index: number) {
  return `emails[${index}].address` as const
}
```

```html showLineNumbers title="form.ts"
<ng-container
  [tanstackField]="form"
  [name]="addressOf($index)"
  #addressField="field"
>
  <div
    kuiField
    orientation="horizontal"
    [attr.data-invalid]="isInvalid(addressField.api) ? 'true' : null"
  >
    <div kuiFieldContent>
      <div kuiInputGroup>
        <input
          kuiInputGroupInput
          [id]="'form-tanstack-array-email-' + $index"
          [name]="addressField.api.name"
          [value]="addressField.api.state.value"
          (blur)="addressField.api.handleBlur()"
          (input)="addressField.api.handleChange($any($event.target).value)"
          [attr.aria-invalid]="isInvalid(addressField.api) ? 'true' : null"
          placeholder="name@example.com"
          type="email"
        />
        @if (emailsField.api.state.value.length > 1) {
        <div kuiInputGroupAddon align="inline-end">
          <button
            kuiInputGroupButton
            variant="ghost"
            size="icon-xs"
            (click)="emailsField.api.removeValue($index)"
            [attr.aria-label]="'Remove email ' + ($index + 1)"
          >
            <svg iconPlaceholder lucide="XIcon"></svg>
          </button>
        </div>
        }
      </div>
      @if (isInvalid(addressField.api)) {
      <div kuiFieldError [errors]="addressField.api.state.meta.errors"></div>
      }
    </div>
  </div>
</ng-container>
```

### Adding Items

Use `pushValue(item)` to add items to an array field. You can disable the button when the array reaches its maximum length.

```html showLineNumbers title="form.ts"
<button
  kuiButton
  variant="outline"
  size="sm"
  (click)="emailsField.api.pushValue({ address: '' })"
  [disabled]="emailsField.api.state.value.length >= 5"
>
  Add Email Address
</button>
```

### Removing Items

Use `removeValue(index)` to remove items from an array field. You can conditionally show the remove button only when there's more than one item.

```html showLineNumbers title="form.ts"
@if (emailsField.api.state.value.length > 1) {
<button
  kuiInputGroupButton
  (click)="emailsField.api.removeValue($index)"
  [attr.aria-label]="'Remove email ' + ($index + 1)"
>
  <svg iconPlaceholder lucide="XIcon"></svg>
</button>
}
```

### Array Validation

Validate array fields using Zod's array methods.

```ts showLineNumbers title="form.ts"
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
