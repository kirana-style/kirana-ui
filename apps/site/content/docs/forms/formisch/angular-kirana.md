---
title: Formisch
description: Build forms in Angular using Formisch and Valibot.
section: forms
keywords: [formisch, forms, valibot, validation, field, angular]
---

# Formisch

This guide covers building forms with [Formisch](https://formisch.dev), the lightweight, schema-first, and fully type-safe form library, with its Angular adapter. We'll create forms with the `kuiField` directive, validate them with Valibot schemas, handle errors, and ensure accessibility.

## Demo

We'll build the following form. It has a simple text input and a textarea. On submit, we'll validate the form data and display any errors.

> [!NOTE]
> For the purpose of this demo, we have intentionally disabled browser validation to show how schema validation and form errors work in Formisch. It is recommended to add basic browser validation in your production code.

<!-- ::preview item="form-formisch-demo" height="700" combinations="angular/kirana" -->

## Approach

This form leverages Formisch for headless, schema-first form handling. We'll build our form using the `kuiField` directive, which gives you **complete flexibility over the markup and styling**.

- Uses Formisch's `injectForm` function for form state management.
- The `[formischForm]` directive on the native `<form>` element, with `[formischSubmit]` for submit handling.
- The `*formischField` directive for each field, and `[formischControl]` to bind it to a native control.
- Schema validation using [Valibot](https://valibot.dev).
- Type-safe field paths inferred from the schema.

## Form Methods

Formisch exposes form operations as **top-level functions** rather than methods on a form object. Import only what you need:

```ts
import { getInput, insert, reset, submit } from "@formisch/angular"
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

This design keeps the API flexible and consistent across all methods. See the [full methods reference](https://formisch.dev/angular/guides/form-methods) for details.

## Installation

Install Formisch and Valibot:

<!-- ::install packages="@formisch/angular valibot" -->

Then the components the form is built from:

<!-- ::install exec="kirana-style ui add button card field input input-group" -->

## Anatomy

Here's a basic example of a form using Formisch's directives and Kirana UI's `kuiField` directive. A field's state is signals: `field.errors()`, `field.input()`.

```html showLineNumbers {2-19}
<form [formischForm]="form" [formischSubmit]="handleSubmit">
  <div kuiFieldGroup>
    <ng-container *formischField="['title'] of form; let field">
      <div kuiField [attr.data-invalid]="field.errors() ? 'true' : null">
        <label kuiFieldLabel for="form-title">Bug Title</label>
        <input
          kuiInput
          [formischControl]="field"
          id="form-title"
          placeholder="Login button not working on mobile"
          autocomplete="off"
        />
        <p kuiFieldDescription>Provide a concise title for your bug report.</p>
        @if (field.errors(); as errors) {
          <div kuiFieldError [errors]="messages(errors)"></div>
        }
      </div>
    </ng-container>
  </div>
</form>
```

> [!NOTE]
> Formisch's errors are strings: `messages` maps them to the `{ message }` objects `kuiFieldError` takes.

## Form

### Create a form schema

We'll start by defining the shape of our form using a Valibot schema. Formisch infers all input and output types directly from this schema.

```ts showLineNumbers title="form.ts"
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

Next, we'll use the `injectForm` function from Formisch to create our form instance. The schema is passed directly to `injectForm`: there is no resolver step.

```ts showLineNumbers title="form.ts"
import { Component } from "@angular/core"
import {
  FormischControl,
  FormischField,
  FormischForm,
  injectForm,
} from "@formisch/angular"
import * as v from "valibot"

const FormSchema = v.object({
  // ...
})

@Component({
  selector: "bug-report-form",
  imports: [FormischControl, FormischField, FormischForm /* and the parts */],
  template: `
    <form [formischForm]="form" [formischSubmit]="handleSubmit">
      <!-- Build the form here -->
    </form>
  `,
})
export class BugReportForm {
  protected readonly form = injectForm({
    schema: FormSchema,
    initialInput: {
      title: "",
      description: "",
    },
  })

  protected readonly handleSubmit = (
    output: v.InferOutput<typeof FormSchema>
  ) => {
    // Do something with the validated form values.
    console.log(output)
  }

  protected messages(errors: readonly string[]) {
    return errors.map((message) => ({ message }))
  }
}
```

The `[formischForm]` directive handles the native `<form>` element's submission: it prevents the browser's, runs validation, and only calls the `[formischSubmit]` handler when the data is valid. The handler is an arrow function property, which keeps its `this`.

### Build the form

We can now build the form using Formisch's directives and Kirana UI's `kuiField` directive. The toast shows the submitted values with a component of the demo's own, which `ngx-sonner` gives no inputs: it reads them from its toast's `inputs` through `ToastRef`.

<!-- ::demo-source item="form-formisch-demo" title="form.ts" combinations="angular/kirana" -->

<!-- ::demo-source item="form-formisch-demo" parts="true" combinations="angular/kirana" -->

### Done

That's it. You now have a fully accessible form with client-side validation.

When you submit the form, the `handleSubmit` function will be called with the validated form data. If the form data is invalid, Formisch will populate `field.errors()` for each invalid field and the UI will display them.

## Validation

### Client-side Validation

Formisch validates your form data using the Valibot schema you pass to `injectForm`. There is no resolver: the schema is the single source of truth for both runtime validation and static types.

```ts showLineNumbers title="form.ts"
const FormSchema = v.object({
  title: v.string(),
  description: v.optional(v.string()),
})

protected readonly form = injectForm({
  schema: FormSchema,
  initialInput: {
    title: "",
    description: "",
  },
})
```

### Validation Modes

Formisch separates the **first** validation from **subsequent** validations. You configure them with the `validate` and `revalidate` options on `injectForm`.

```ts showLineNumbers title="form.ts" {3-4}
protected readonly form = injectForm({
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

Display errors next to the field using `kuiFieldError`. Formisch returns errors as an array of strings, so map them to the shape `kuiFieldError` expects. For styling and accessibility:

- Add the `data-invalid` attribute to the `kuiField` element.
- Mark the form control invalid: `[formischControl]` writes `aria-invalid` on a native control; bind it yourself on `kuiSelectTrigger`, `kuiCheckbox`, etc.

```html showLineNumbers title="form.ts"
<ng-container *formischField="['email'] of form; let field">
  <div kuiField [attr.data-invalid]="field.errors() ? 'true' : null">
    <label kuiFieldLabel for="form-email">Email</label>
    <input kuiInput [formischControl]="field" id="form-email" type="email" />
    @if (field.errors(); as errors) {
    <div kuiFieldError [errors]="messages(errors)"></div>
    }
  </div>
</ng-container>
```

## Working with Different Field Types

Formisch exposes two ways to bind a field to an element:

- **Native HTML elements** (like `kuiInput` and `kuiTextarea`): add `[formischControl]="field"`. It writes the field's input into the element, and wires up `name`, `aria-invalid`, and the input, change, focus and blur handlers for you.
- **Component-library inputs** (like `kuiSelect`, `kuiCheckbox`, `kuiRadioGroup`, `kuiSwitch`): read the value from `field.input()` and call `field.setInput(value)` to update it.

### Input

- For input fields, add `[formischControl]="field"` to the `kuiInput` element.
- To show errors, add the `data-invalid` attribute to the `kuiField` element; `[formischControl]` marks the input.

<!-- ::preview item="form-formisch-input" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container *formischField="['username'] of form; let field">
  <div kuiField [attr.data-invalid]="field.errors() ? 'true' : null">
    <label kuiFieldLabel for="form-username">Username</label>
    <input kuiInput [formischControl]="field" id="form-username" />
    @if (field.errors(); as errors) {
    <div kuiFieldError [errors]="messages(errors)"></div>
    }
  </div>
</ng-container>
```

### Textarea

- For textarea fields, add `[formischControl]="field"` to the `kuiTextarea` element.
- To show errors, add the `data-invalid` attribute to the `kuiField` element; `[formischControl]` marks the textarea.

<!-- ::preview item="form-formisch-textarea" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container *formischField="['about'] of form; let field">
  <div kuiField [attr.data-invalid]="field.errors() ? 'true' : null">
    <label kuiFieldLabel for="form-about">More about you</label>
    <textarea
      kuiTextarea
      [formischControl]="field"
      id="form-about"
      placeholder="I'm a software engineer..."
      [sx]="styles.about"
    ></textarea>
    <p kuiFieldDescription>
      Tell us more about yourself. This will be used to help us personalize your
      experience.
    </p>
    @if (field.errors(); as errors) {
    <div kuiFieldError [errors]="messages(errors)"></div>
    }
  </div>
</ng-container>
```

### Select

- For select components, bind `field.input()` to the `kuiSelect` root's `[value]`, and call `field.setInput` from its `(valueChange)`, which gives the chosen value.
- To show errors, add the `aria-invalid` attribute to the `kuiSelectTrigger` element and the `data-invalid` attribute to the `kuiField` element.
- Give the `kuiSelect` root its `[items]`, each value's label, which the trigger shows.

<!-- ::preview item="form-formisch-select" height="500" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container *formischField="['language'] of form; let field">
  <div
    kuiField
    orientation="responsive"
    [attr.data-invalid]="field.errors() ? 'true' : null"
  >
    <div kuiFieldContent>
      <label kuiFieldLabel for="form-language">Spoken Language</label>
      <p kuiFieldDescription>
        For best results, select the language you speak.
      </p>
      @if (field.errors(); as errors) {
      <div kuiFieldError [errors]="messages(errors)"></div>
      }
    </div>
    <ng-container
      kuiSelect
      [items]="items"
      [value]="field.input()"
      (valueChange)="field.setInput(text($event))"
    >
      <button
        kuiSelectTrigger
        id="form-language"
        [attr.aria-invalid]="field.errors() !== null ? 'true' : null"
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

- For a single checkbox, bind `field.input()` to the `kuiCheckbox` element's `[checked]`, and call `field.setInput` from its `(checkedChange)`.
- For checkbox arrays, call `field.setInput` with a new array, the value added or taken out.
- To show errors, bind the `kuiCheckbox` element's `[aria-invalid]` and add the `data-invalid` attribute to the `kuiField` element.
- Remember to add `data-slot="checkbox-group"` to the `kuiFieldGroup` element for proper styling and spacing.

<!-- ::preview item="form-formisch-checkbox" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container *formischField="['tasks'] of form; let field">
  <fieldset kuiFieldSet [attr.data-invalid]="field.errors() ? 'true' : null">
    <legend kuiFieldLegend variant="label">Tasks</legend>
    <p kuiFieldDescription>
      Get notified when tasks you've created have updates.
    </p>
    <div kuiFieldGroup data-slot="checkbox-group">
      @for (task of tasks; track task.id) {
      <div
        kuiField
        orientation="horizontal"
        [attr.data-invalid]="field.errors() ? 'true' : null"
      >
        <span
          kuiCheckbox
          [id]="'form-checkbox-' + task.id"
          [aria-invalid]="field.errors() !== null ? true : undefined"
          [checked]="(field.input() ?? []).includes(task.id)"
          (checkedChange)="
              field.setInput(toggled(field.input() ?? [], task.id, $event))
            "
        ></span>
        <label
          kuiFieldLabel
          [attr.for]="'form-checkbox-' + task.id"
          [sx]="styles.normal"
          >{{ task.label }}</label
        >
      </div>
      }
    </div>
    @if (field.errors(); as errors) {
    <div kuiFieldError [errors]="messages(errors)"></div>
    }
  </fieldset>
</ng-container>
```

```ts showLineNumbers title="form.ts"
/** `list` with `id` in it once its box is checked, and without it once it is not. */
protected toggled(list: readonly string[], id: string, checked: boolean) {
  return checked ? [...list, id] : list.filter((value) => value !== id)
}
```

### Radio Group

- For radio groups, bind `field.input()` to the `kuiRadioGroup` element's `[value]`, and call `field.setInput` from its `(valueChange)`.
- To show errors, add the `data-invalid` attribute to the `kuiField` element.

<!-- ::preview item="form-formisch-radiogroup" height="700" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container *formischField="['plan'] of form; let field">
  <fieldset kuiFieldSet [attr.data-invalid]="field.errors() ? 'true' : null">
    <legend kuiFieldLegend>Plan</legend>
    <p kuiFieldDescription>
      You can upgrade or downgrade your plan at any time.
    </p>
    <div
      kuiRadioGroup
      [value]="field.input()"
      (valueChange)="field.setInput(text($event))"
    >
      @for (plan of plans; track plan.id) {
      <label kuiFieldLabel [attr.for]="'form-radiogroup-' + plan.id">
        <div
          kuiField
          orientation="horizontal"
          [attr.data-invalid]="field.errors() ? 'true' : null"
        >
          <div kuiFieldContent>
            <div kuiFieldTitle>{{ plan.title }}</div>
            <p kuiFieldDescription>{{ plan.description }}</p>
          </div>
          <span
            kuiRadioGroupItem
            [value]="plan.id"
            [id]="'form-radiogroup-' + plan.id"
            [aria-invalid]="field.errors() !== null ? true : undefined"
          ></span>
        </div>
      </label>
      }
    </div>
    @if (field.errors(); as errors) {
    <div kuiFieldError [errors]="messages(errors)"></div>
    }
  </fieldset>
</ng-container>
```

### Switch

- For switches, bind `field.input()` to the `kuiSwitch` element's `[checked]`, and call `field.setInput` from its `(checkedChange)`.
- To show errors, bind the `kuiSwitch` element's `[aria-invalid]` and add the `data-invalid` attribute to the `kuiField` element.

<!-- ::preview item="form-formisch-switch" height="500" combinations="angular/kirana" -->

```html showLineNumbers title="form.ts"
<ng-container *formischField="['twoFactor'] of form; let field">
  <div
    kuiField
    orientation="horizontal"
    [attr.data-invalid]="field.errors() ? 'true' : null"
  >
    <div kuiFieldContent>
      <label kuiFieldLabel for="form-twoFactor">
        Multi-factor authentication
      </label>
      <p kuiFieldDescription>
        Enable multi-factor authentication to secure your account.
      </p>
      @if (field.errors(); as errors) {
      <div kuiFieldError [errors]="messages(errors)"></div>
      }
    </div>
    <span
      kuiSwitch
      id="form-twoFactor"
      [checked]="field.input()"
      (checkedChange)="field.setInput($event)"
      [aria-invalid]="field.errors() !== null ? true : undefined"
    ></span>
  </div>
</ng-container>
```

### Complex Forms

Here is an example of a more complex form with multiple fields and validation.

<!-- ::preview item="form-formisch-complex" height="1300" combinations="angular/kirana" -->

## Resetting the Form

Formisch exposes a top-level `reset` function. Pass the form store to reset it to its initial input; the component holds the function (`protected readonly reset = reset`) for its template.

```html showLineNumbers
<button kuiButton variant="outline" (click)="reset(form)">Reset</button>
```

You can also reset to new initial values, or reset while keeping the user's current input:

```ts showLineNumbers
// Reset to a fresh set of initial values
reset(form, { initialInput: { title: "", description: "" } })

// Sync the baseline to new server data, but keep the user's edits
reset(form, { initialInput: serverData, keepInput: true })
```

## Array Fields

Formisch provides a `*formischFieldArray` directive and a set of helper functions for managing dynamic array fields. Use it whenever you need to add, remove, or reorder items.

<!-- ::preview item="form-formisch-array" height="700" combinations="angular/kirana" -->

### Using the field array

`*formischFieldArray` follows the same shape as `*formischField`. Its `items()` holds a stable key per item, which the `@for` block tracks.

```html showLineNumbers title="form.ts"
<ng-container *formischFieldArray="['emails'] of form; let fieldArray">
  <div kuiFieldGroup [sx]="styles.options">
    @for (item of fieldArray.items(); track item; let index = $index) {
    <ng-container
      *formischField="['emails', index, 'address'] of form; let field"
    >
      <!-- ... -->
    </ng-container>
    }
  </div>
</ng-container>
```

### Array Field Structure

Wrap your array fields in a `kuiFieldSet` with a `kuiFieldLegend` and `kuiFieldDescription`.

```html showLineNumbers title="form.ts"
<fieldset kuiFieldSet [sx]="styles.options">
  <legend kuiFieldLegend variant="label">Email Addresses</legend>
  <p kuiFieldDescription>
    Add up to 5 email addresses where we can contact you.
  </p>
  <div kuiFieldGroup [sx]="styles.options"><!-- Array items go here --></div>
</fieldset>
```

### Adding Items

Use the `insert` function to add new items to the array. By default new items are appended to the end. You can also pass an `at` index to insert at a specific position.

```html showLineNumbers title="form.ts"
<button
  kuiButton
  variant="outline"
  size="sm"
  (click)="insert(form, { path: ['emails'], initialInput: { address: '' } })"
  [disabled]="fieldArray.items().length >= 5"
>
  Add Email Address
</button>
```

### Removing Items

Use the `remove` function with an `at` index to remove items from the array.

```html showLineNumbers title="form.ts"
@if (fieldArray.items().length > 1) {
<div kuiInputGroupAddon align="inline-end">
  <button
    kuiInputGroupButton
    variant="ghost"
    size="icon-xs"
    (click)="remove(form, { path: ['emails'], at: index })"
    [attr.aria-label]="'Remove email ' + (index + 1)"
  >
    <svg iconPlaceholder lucide="XIcon"></svg>
  </button>
</div>
}
```

Formisch also exposes `move`, `swap`, and `replace` for reordering and replacing items. They follow the same `(form, config)` signature.

### Array Validation

Use Valibot's `array` and pipeline validators to constrain array fields.

```ts showLineNumbers title="form.ts"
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
