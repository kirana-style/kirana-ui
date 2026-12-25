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
  card: css({
    width: { "*": null, base: "100%" },
    maxWidth: { [breakpoint.sm]: containerSize.md },
  }),
}

const formSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters.")
    .max(10, "Username must be at most 10 characters.")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores."
    ),
})

const form = useForm({
  defaultValues: {
    username: "",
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
    <Card :sx="styles.card">
      <CardHeader>
        <CardTitle>Profile Settings</CardTitle>
        <CardDescription
          >Update your profile information below.</CardDescription
        >
      </CardHeader>
      <CardContent>
        <form id="form-tanstack-input" @submit.prevent="form.handleSubmit()">
          <FieldGroup>
            <form.Field name="username" v-slot="{ field }">
              <Field :data-invalid="isInvalid(field)">
                <FieldLabel for="form-tanstack-input-username"
                  >Username</FieldLabel
                >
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
                  This is your public display name. Must be between 3 and 10
                  characters. Must only contain letters, numbers, and
                  underscores.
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
          <Button type="submit" form="form-tanstack-input">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
