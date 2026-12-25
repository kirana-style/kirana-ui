<script setup lang="ts">
import { css, props as styleProps } from "@kirana-style/core"
import { useForm } from "@tanstack/vue-form"
import { markRaw } from "vue"
import { toast } from "vue-sonner"
import * as z from "zod"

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

const formSchema = z.object({
  responses: z.boolean(),
  tasks: z
    .array(z.string())
    .min(1, "Please select at least one notification type.")
    .refine(
      (value) => value.every((task) => tasks.some((t) => t.id === task)),
      {
        message: "Invalid notification type selected.",
      }
    ),
})

const form = useForm({
  defaultValues: {
    responses: true,
    tasks: [] as string[],
  },
  validators: {
    onSubmit: formSchema,
  },
  onSubmit: async ({ value }) => {
    toast("You submitted the following values:", {
      description: markRaw(SubmittedValues),
      componentProps: { value },
      position: "bottom-right",
      classes: {
        toast: styleProps(styles.toast).className ?? "",
        content: styleProps(styles.toastContent).className ?? "",
      },
    })
  },
})

/** A field is shown invalid once it has been touched and its value fails the schema. */
const isInvalid = (field: {
  state: { meta: { isTouched: boolean; isValid: boolean } }
}) => field.state.meta.isTouched && !field.state.meta.isValid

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
  <div :sx="page.example">
    <Card :sx="styles.card">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Manage your notification preferences.</CardDescription>
      </CardHeader>
      <CardContent>
        <form id="form-tanstack-checkbox" @submit.prevent="form.handleSubmit()">
          <FieldGroup>
            <form.Field name="responses" v-slot="{ field }">
              <div>
                <FieldSet>
                  <FieldLegend variant="label">Responses</FieldLegend>
                  <FieldDescription>
                    Get notified for requests that take time, like research or
                    image generation.
                  </FieldDescription>
                  <FieldGroup data-slot="checkbox-group">
                    <Field
                      orientation="horizontal"
                      :data-invalid="isInvalid(field)"
                    >
                      <Checkbox
                        id="form-tanstack-checkbox-responses"
                        :name="field.name"
                        :checked="field.state.value"
                        @update:checked="
                          (checked: boolean | 'indeterminate' | undefined) =>
                            field.handleChange(checked === true)
                        "
                        disabled
                      />
                      <FieldLabel
                        for="form-tanstack-checkbox-responses"
                        :sx="styles.fieldLabel"
                        >Push notifications</FieldLabel
                      >
                    </Field>
                  </FieldGroup>
                </FieldSet>
                <FieldError
                  v-if="isInvalid(field)"
                  :errors="field.state.meta.errors"
                />
              </div>
            </form.Field>
            <FieldSeparator />
            <form.Field name="tasks" mode="array" v-slot="{ field }">
              <FieldGroup>
                <FieldSet :data-invalid="isInvalid(field)">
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
                        :sx="styles.fieldLabel2"
                        >{{ task.label }}</FieldLabel
                      >
                    </Field>
                  </FieldGroup>
                </FieldSet>
                <FieldError
                  v-if="isInvalid(field)"
                  :errors="field.state.meta.errors"
                />
              </FieldGroup>
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" @click="form.reset()">
            Reset
          </Button>
          <Button type="submit" form="form-tanstack-checkbox">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
