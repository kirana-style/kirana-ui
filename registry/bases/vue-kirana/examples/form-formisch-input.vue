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

const FormSchema = v.object({
  username: v.pipe(
    v.string(),
    v.minLength(3, "Username must be at least 3 characters."),
    v.maxLength(10, "Username must be at most 10 characters."),
    v.regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores."
    )
  ),
})

const form = useForm({
  schema: FormSchema,
  initialInput: {
    username: "",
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
        <Form :of="form" id="form-formisch-input" :on-submit="handleSubmit">
          <FieldGroup>
            <FormischField :of="form" :path="['username']" v-slot="field">
              <Field :data-invalid="field.errors !== null">
                <FieldLabel for="form-formisch-input-username"
                  >Username</FieldLabel
                >
                <Input
                  v-bind="field.props"
                  id="form-formisch-input-username"
                  v-model="field.input"
                  :aria-invalid="field.errors !== null"
                  placeholder="kirana"
                  autocomplete="username"
                />
                <FieldDescription>
                  This is your public display name. Must be between 3 and 10
                  characters. Must only contain letters, numbers, and
                  underscores.
                </FieldDescription>
                <FieldError
                  v-if="field.errors"
                  :errors="messages(field.errors)"
                />
              </Field>
            </FormischField>
          </FieldGroup>
        </Form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" @click="reset(form)">
            Reset
          </Button>
          <Button type="submit" form="form-formisch-input">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
