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
    minHeight: { "*": null, base: space[24] },
    resize: { "*": null, base: "none" },
  }),
  bugReportFormInputGroupText: css({
    fontVariantNumeric: { "*": null, base: "tabular-nums" },
  }),
}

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

const form = useForm({
  schema: FormSchema,
  initialInput: {
    title: "",
    description: "",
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
    <Card :sx="styles.bugReportFormCard">
      <CardHeader>
        <CardTitle>Bug Report</CardTitle>
        <CardDescription>
          Help us improve by reporting bugs you encounter.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form :of="form" id="form-formisch-demo" :on-submit="handleSubmit">
          <FieldGroup>
            <FormischField :of="form" :path="['title']" v-slot="field">
              <Field :data-invalid="field.errors !== null">
                <FieldLabel for="form-formisch-demo-title"
                  >Bug Title</FieldLabel
                >
                <Input
                  v-bind="field.props"
                  id="form-formisch-demo-title"
                  v-model="field.input"
                  :aria-invalid="field.errors !== null"
                  placeholder="Login button not working on mobile"
                  autocomplete="off"
                />
                <FieldError
                  v-if="field.errors"
                  :errors="messages(field.errors)"
                />
              </Field>
            </FormischField>
            <FormischField :of="form" :path="['description']" v-slot="field">
              <Field :data-invalid="field.errors !== null">
                <FieldLabel for="form-formisch-demo-description"
                  >Description</FieldLabel
                >
                <InputGroup>
                  <InputGroupTextarea
                    v-bind="field.props"
                    id="form-formisch-demo-description"
                    v-model="field.input"
                    placeholder="I'm having an issue with the login button on mobile."
                    :rows="6"
                    :sx="styles.bugReportFormInputGroupTextarea"
                    :aria-invalid="field.errors !== null"
                  />
                  <InputGroupAddon align="block-end">
                    <InputGroupText :sx="styles.bugReportFormInputGroupText"
                      >{{ (field.input ?? "").length }}/100
                      characters</InputGroupText
                    >
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>
                  Include steps to reproduce, expected behavior, and what
                  actually happened.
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
          <Button type="submit" form="form-formisch-demo">Submit</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
