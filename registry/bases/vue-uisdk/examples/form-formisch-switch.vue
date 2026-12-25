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
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../ui/field"
import { Switch } from "../ui/switch"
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
  twoFactor: v.pipe(
    v.boolean(),
    v.check(
      (value) => value === true,
      "It is highly recommended to enable two-factor authentication."
    )
  ),
})

const form = useForm({
  schema: FormSchema,
  initialInput: {
    twoFactor: false,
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
        <CardTitle>Security Settings</CardTitle>
        <CardDescription>
          Manage your account security preferences.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form :of="form" id="form-formisch-switch" :on-submit="handleSubmit">
          <FieldGroup>
            <FormischField :of="form" :path="['twoFactor']" v-slot="field">
              <Field
                orientation="horizontal"
                :data-invalid="field.errors !== null"
              >
                <FieldContent>
                  <FieldLabel for="form-formisch-switch-twoFactor"
                    >Multi-factor authentication</FieldLabel
                  >
                  <FieldDescription>
                    Enable multi-factor authentication to secure your account.
                  </FieldDescription>
                  <FieldError
                    v-if="field.errors"
                    :errors="messages(field.errors)"
                  />
                </FieldContent>
                <Switch
                  id="form-formisch-switch-twoFactor"
                  :checked="field.input ?? false"
                  @update:checked="
                    (checked: boolean | undefined) =>
                      (field.input = checked === true)
                  "
                  :aria-invalid="field.errors !== null"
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
          <Button type="submit" form="form-formisch-switch">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
