---
title: Forms
description: A control with a name is submitted with its form and follows its reset; Field and Form add labels, errors and validation.
section: primitives
order: 6
keywords:
  [
    forms,
    field,
    validation,
    validate,
    actionsRef,
    name,
    submit,
    reset,
    error,
    label,
    date,
    iso,
  ]
---

# Forms

## Native forms

A control with a `name` is submitted with the form around it and follows the form's reset. It
does so through a native input it draws, so a `<form>` and `FormData` need nothing from the
library:

```tsx
<form action="/save">
  <Switch.Root name="alerts">
    <Switch.Thumb />
  </Switch.Root>
  <button type="submit">Save</button>
</form>
```

`form` names a form the control is not inside, by its id. `disabled` and `required` are the
control's props.

## Read only

`readOnly` shows a control as it is: it keeps its focus and its place in the form, its value is
submitted, and it cannot be changed. These take it, and no other component:

| Control                                                                                        | Read only, it                                                          |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Checkbox, Switch, RadioGroup, SegmentedControl, Rating, NumberField, DateField, TimeField, Otp | Takes no press and no key that would change it                         |
| TagsInput, ColorPicker                                                                         | Shows what it holds; no key, press or drag changes it                  |
| Slider                                                                                         | Moves no thumb, by key or pointer                                      |
| Select, Combobox, Autocomplete                                                                 | Still opens, and its list can be gone through; no item can be chosen   |
| Calendar, MonthPicker, YearPicker                                                              | Its days, months or years can be moved through, and none can be chosen |
| DatePicker                                                                                     | Does not open                                                          |
| Editable                                                                                       | Shows its text, and does not go into editing                           |

A read-only part has `data-readonly`, to style it.

## A group of checkboxes

[Checkbox Group](/docs/primitives/components/checkbox-group) holds the values of the checkboxes
checked inside it as one list. A checkbox marked `parent` stands for all of them: it is checked
when every one is, mixed when some are, and a press on it sets them all.

```tsx
<CheckboxGroup defaultValue={["mail"]} allValues={["mail", "push", "text"]}>
  <Checkbox.Root parent>
    <Checkbox.Indicator />
  </Checkbox.Root>
  <Checkbox.Root name="notify" value="mail">
    <Checkbox.Indicator />
  </Checkbox.Root>
  <Checkbox.Root name="notify" value="push">
    <Checkbox.Indicator />
  </Checkbox.Root>
  <Checkbox.Root name="notify" value="text">
    <Checkbox.Indicator />
  </Checkbox.Root>
</CheckboxGroup>
```

Each box is submitted under its own `name` with its `value`; the parent is not submitted.

## A label for one radio

An `id` on `RadioGroup.Item` goes on its native radio, as on Checkbox and Switch, so a label
written beside it reaches it:

```tsx
<RadioGroup.Item value="free" id="plan-free" />
<label htmlFor="plan-free">Free</label>
```

## A label for an input part

Where a component types into an input part, an `id` given to that part is kept, so a label
written anywhere on the page names it. This holds for `NumberField.Input` (its buttons'
`aria-controls` follow it), `Editable.Input`, `Otp.Input` and `TagsInput.Input`:

```tsx
<label htmlFor="quantity">Quantity</label>
<NumberField.Root defaultValue={1}>
  <NumberField.Group>
    <NumberField.Decrement>-</NumberField.Decrement>
    <NumberField.Input id="quantity" />
    <NumberField.Increment>+</NumberField.Increment>
  </NumberField.Group>
</NumberField.Root>
```

## Files

[File Upload](/docs/primitives/components/file-upload) draws the hidden file input as the last
child of its root: that input is what the form submits under the root's `name`, and what the file
picker fills. So a `Trigger` alone is enough to choose files, with no area to drop them on:

```tsx
<FileUpload.Root name="cv" accept=".pdf">
  <FileUpload.Trigger>Choose a file</FileUpload.Trigger>
  <FileUpload.List>
    <FileUpload.Items>
      {(entry) => (
        <FileUpload.Item entry={entry}>
          <FileUpload.ItemName />
        </FileUpload.Item>
      )}
    </FileUpload.Items>
  </FileUpload.List>
</FileUpload.Root>
```

A `Dropzone` adds a place to drop files, and a pointer's press on it opens the picker too. It is a
group, not a control: it takes no Tab stop and no keys, and the `Trigger` inside it or beside it
is the keyboard's way in. Name the group with `aria-label`.

## Dates in a form

Every date a component takes and gives is an ISO string (`2026-03-14`), whatever
`calendarSystem` lays it out in.

A [Calendar](/docs/primitives/components/calendar) with a `name` is submitted through its
`Calendar.Input` part: a day; the first and the last day of a range, as two entries; each day
of a list (`mode="multiple"`).

The chosen day pressed again is taken away, and the value is `null`. With `required`, a day once
chosen stays chosen (with `mode="multiple"`, the last day cannot be taken away). `required` on a
calendar does not make a form ask for a value; on a [Date Picker](/docs/primitives/components/date-picker)
it does: inside a `Field`, an empty date picker is then invalid.

A [Month Picker](/docs/primitives/components/month-picker) and a
[Year Picker](/docs/primitives/components/year-picker) are submitted the same way, through their
`Input` part: a month as its first day (`2026-03-01`), a year as its first day (`2026-01-01`), a
range as its first and its last, two entries. With `required`, a month or a year once chosen stays
chosen, and inside a `Field` none chosen is invalid.

## Field

[Field](/docs/primitives/components/field) ties a control to its label, its description and its
error, and holds its validity. Inside a field, a control is the field's: it takes the field's
name, the label names it, and the parts say the field's state (`data-touched`, `data-dirty`,
`data-filled`, `data-focused`, `data-invalid`, `data-valid`).

`validate` is a check of your own, which may be asynchronous. `validationMode` says when the
field is checked: on submit (the default), on blur or on change.

## Form

[Form](/docs/primitives/components/form) checks its fields when it is submitted and moves focus to
the first that is wrong. `errors` takes what a server refused, by field name, and each field shows
its own until it changes. `onFormSubmit` gives the values as an object when every field is valid,
and the page is not left.

### Check it before a submit

A long form shown a page at a time has to check one page before it shows the next, and a Save
button may want to know whether there is anything to save. Hold the form's handle (`actionsRef`):

| On the handle         | What it does                                                                                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `validate()`          | Checks every field and shows what is wrong. Gives whether all are right, or a promise of it while a check of your own is yet to answer. Nothing is sent, and focus does not move |
| `validate(name)`      | The same for the fields of one `name` alone                                                                                                                                      |
| `state()`             | `valid` (`null` until every field is checked), `errors` by field name, `touched` and `dirty`, whether a value is not the one it began with                                       |
| `subscribe(listener)` | Calls `listener` with the state each time it changes, and returns the stop                                                                                                       |

```tsx
import { useRef, useState } from "react"
import { Field } from "@kirana-ui/react/field"
import { Form } from "@kirana-ui/react/form"
import type { FormActions } from "@kirana-ui/react"

export function SignUp() {
  const form = useRef<FormActions | null>(null)
  const [page, setPage] = useState(1)

  async function next() {
    // The fields of this page only: the next page's are not asked for yet.
    if (await form.current?.validate("email")) setPage(2)
  }

  return (
    <Form actionsRef={form} onFormSubmit={(values) => console.log(values)}>
      <div hidden={page !== 1}>
        <Field.Root name="email">
          <Field.Label>Email</Field.Label>
          <Field.Control type="email" required />
          <Field.Error />
        </Field.Root>
        <button type="button" onClick={next}>
          Next
        </button>
      </div>
      <div hidden={page !== 2}>
        <Field.Root name="team">
          <Field.Label>Team</Field.Label>
          <Field.Control required />
          <Field.Error />
        </Field.Root>
        <button type="submit">Create the account</button>
      </div>
    </Form>
  )
}
```

Both pages stay in the form, so what the first holds is submitted with the second. `Field.Root`
takes `actionsRef` too, for one field alone. [Control from outside](/docs/primitives/control) has
the handle on every framework.

[Fieldset](/docs/primitives/components/fieldset) groups fields under a legend, and can disable
them together.
