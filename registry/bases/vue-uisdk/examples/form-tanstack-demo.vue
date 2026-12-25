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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../ui/field"
import { Input } from "../ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "../ui/input-group"
import { breakpoint, containerSize, space } from "../../../core/scales"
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
  bugReportFormCard: css({
    width: { "*": null, base: "100%" },
    maxWidth: { [breakpoint.sm]: containerSize.md },
  }),
  bugReportFormInputGroupTextarea: css({
    minHeight: space[24],
    resize: "none",
  }),
  bugReportFormInputGroupText: css({
    fontVariantNumeric: { "*": null, base: "tabular-nums" },
  }),
}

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

const form = useForm({
  defaultValues: {
    title: "",
    description: "",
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
</script>

<template>
  <div :sx="page.example">
    <Card :sx="styles.bugReportFormCard">
      <CardHeader>
        <CardTitle>Bug Report</CardTitle>
        <CardDescription>
          Help us improve by reporting bugs you encounter.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form id="bug-report-form" @submit.prevent="form.handleSubmit()">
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
                <FieldError
                  v-if="isInvalid(field)"
                  :errors="field.state.meta.errors"
                />
              </Field>
            </form.Field>
            <form.Field name="description" v-slot="{ field }">
              <Field :data-invalid="isInvalid(field)">
                <FieldLabel :for="field.name">Description</FieldLabel>
                <InputGroup>
                  <InputGroupTextarea
                    :id="field.name"
                    :name="field.name"
                    :model-value="field.state.value"
                    @blur="field.handleBlur"
                    @update:model-value="
                      (value: string | undefined) =>
                        field.handleChange(value ?? '')
                    "
                    placeholder="I'm having an issue with the login button on mobile."
                    :rows="6"
                    :sx="styles.bugReportFormInputGroupTextarea"
                    :aria-invalid="isInvalid(field)"
                  />
                  <InputGroupAddon align="block-end">
                    <InputGroupText :sx="styles.bugReportFormInputGroupText"
                      >{{ field.state.value.length }}/100
                      characters</InputGroupText
                    >
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>
                  Include steps to reproduce, expected behavior, and what
                  actually happened.
                </FieldDescription>
                <FieldError
                  v-if="isInvalid(field)"
                  :errors="field.state.meta.errors"
                />
              </Field>
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" @click="form.reset()">
            Reset
          </Button>
          <Button type="submit" form="bug-report-form">Submit</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
