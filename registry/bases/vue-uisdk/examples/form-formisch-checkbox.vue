<script setup lang="ts">
import { Form, Field as FormischField, reset, useForm } from "@formisch/vue"
import type { SubmitHandler } from "@formisch/vue"
import { css, props as styleProps } from "@kirana-style/core"
import { markRaw } from "vue"
import { toast } from "vue-sonner"
import * as v from "valibot"

import SubmittedValues from "../components/SubmittedValues.vue"
import { Button } from "../ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { Checkbox } from "../ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
} from "../ui/field"
import {
  breakpoint,
  containerSize,
  fontWeight,
  space,
} from "../../../core/scales"
import { radius } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"

const styles = {
  // The toast upstream's demos raise: `rounded-[calc(var(--radius)+4px)]`, its content
  // `flex flex-col gap-2`.
  toast: css({ "--border-radius": `calc(${radius.lg} + 4px)` }),
  toastContent: css({
    display: "flex",
    flexDirection: "column",
    gap: space[2],
  }),
  card: css({
    width: { "*": null, base: "100%" },
    maxWidth: { [breakpoint.sm]: containerSize.md },
  }),
  fieldLabel: css({
    fontWeight: { "*": null, base: fontWeight.normal },
  }),
  fieldLabel2: css({
    fontWeight: { "*": null, base: fontWeight.normal },
  }),
}

const tasks = [
  {
    id: "push",
    label: "Push notifications",
  },
  {
    id: "email",
    label: "Email notifications",
  },
] as const

const FormSchema = v.object({
  responses: v.boolean(),
  tasks: v.pipe(
    v.array(v.string()),
    v.minLength(1, "Please select at least one notification type."),
    v.check(
      (value) => value.every((task) => tasks.some((t) => t.id === task)),
      "Invalid notification type selected."
    )
  ),
})

const form = useForm({
  schema: FormSchema,
  initialInput: {
    responses: true,
    tasks: [],
  },
})

// The handler is bound as the form's `onSubmit` prop (`:on-submit`), as `@submit` binds it: with
// `exactOptionalPropertyTypes` on, Vue's type check reads `@submit` on Formisch's generic `Form`
// as `never`.
const handleSubmit: SubmitHandler<typeof FormSchema> = (output) => {
  toast("You submitted the following values:", {
    description: markRaw(SubmittedValues),
    componentProps: { value: output },
    position: "bottom-right",
    classes: {
      toast: styleProps(styles.toast).className ?? "",
      content: styleProps(styles.toastContent).className ?? "",
    },
  })
}

/** Formisch's messages as `FieldError` takes them. */
const messages = (errors: readonly string[]) =>
  errors.map((message) => ({ message }))

/** `list` with `id` in it once its box is checked, and without it once it is not. */
const toggled = (
  list: readonly string[],
  id: string,
  checked: boolean | "indeterminate" | undefined
) => (checked === true ? [...list, id] : list.filter((value) => value !== id))
</script>

<template>
  <div :sx="page.example">
    <Card :sx="styles.card">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Manage your notification preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form :of="form" id="form-formisch-checkbox" :on-submit="handleSubmit">
          <FieldGroup>
            <FormischField :of="form" :path="['responses']" v-slot="field">
              <div>
                <FieldSet :data-invalid="field.errors !== null">
                  <FieldLegend variant="label">Responses</FieldLegend>
                  <FieldDescription>
                    Get notified for requests that take time, like research or
                    image generation.
                  </FieldDescription>
                  <FieldGroup data-slot="checkbox-group">
                    <Field orientation="horizontal">
                      <Checkbox
                        id="form-formisch-checkbox-responses"
                        :checked="field.input ?? false"
                        @update:checked="
                          (checked: boolean | 'indeterminate' | undefined) =>
                            (field.input = checked === true)
                        "
                        disabled
                      />
                      <FieldLabel
                        for="form-formisch-checkbox-responses"
                        :sx="styles.fieldLabel"
                        >Push notifications</FieldLabel
                      >
                    </Field>
                  </FieldGroup>
                </FieldSet>
                <FieldError
                  v-if="field.errors"
                  :errors="messages(field.errors)"
                />
              </div>
            </FormischField>
            <FieldSeparator />
            <FormischField :of="form" :path="['tasks']" v-slot="field">
              <FieldGroup>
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
                        :id="`form-formisch-checkbox-${task.id}`"
                        :aria-invalid="field.errors !== null"
                        :checked="(field.input ?? []).includes(task.id)"
                        @update:checked="
                          (checked: boolean | 'indeterminate' | undefined) =>
                            (field.input = toggled(
                              field.input ?? [],
                              task.id,
                              checked
                            ))
                        "
                      />
                      <FieldLabel
                        :for="`form-formisch-checkbox-${task.id}`"
                        :sx="styles.fieldLabel2"
                        >{{ task.label }}</FieldLabel
                      >
                    </Field>
                  </FieldGroup>
                </FieldSet>
                <FieldError
                  v-if="field.errors"
                  :errors="messages(field.errors)"
                />
              </FieldGroup>
            </FormischField>
          </FieldGroup>
        </Form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" @click="reset(form)">
            Reset
          </Button>
          <Button type="submit" form="form-formisch-checkbox">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
