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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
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
    maxWidth: { [breakpoint.sm]: containerSize.lg },
  }),
  selectTrigger: css({
    minWidth: { "*": null, base: "120px" },
  }),
}

const spokenLanguages = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Italian", value: "it" },
  { label: "Chinese", value: "zh" },
  { label: "Japanese", value: "ja" },
] as const

/** What the trigger shows for each value: the select reads it from `items`. */
const languageItems = [{ label: "Auto", value: "auto" }, ...spokenLanguages]

const FormSchema = v.object({
  language: v.pipe(
    v.string(),
    v.minLength(1, "Please select your spoken language."),
    v.check(
      (value) => value !== "auto",
      "Auto-detection is not allowed. Please select a specific language."
    )
  ),
})

const form = useForm({
  schema: FormSchema,
  initialInput: {
    language: "",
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
        <CardTitle>Language Preferences</CardTitle>
        <CardDescription
          >Select your preferred spoken language.</CardDescription
        >
      </CardHeader>
      <CardContent>
        <Form :of="form" id="form-formisch-select" :on-submit="handleSubmit">
          <FieldGroup>
            <FormischField :of="form" :path="['language']" v-slot="field">
              <Field
                orientation="responsive"
                :data-invalid="field.errors !== null"
              >
                <FieldContent>
                  <FieldLabel for="form-formisch-select-language"
                    >Spoken Language</FieldLabel
                  >
                  <FieldDescription>
                    For best results, select the language you speak.
                  </FieldDescription>
                  <FieldError
                    v-if="field.errors"
                    :errors="messages(field.errors)"
                  />
                </FieldContent>
                <Select
                  :items="languageItems"
                  :model-value="field.input ?? ''"
                  @update:model-value="
                    (value) =>
                      (field.input = typeof value === 'string' ? value : '')
                  "
                >
                  <SelectTrigger
                    id="form-formisch-select-language"
                    :aria-invalid="field.errors !== null"
                    :sx="styles.selectTrigger"
                  >
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto</SelectItem>
                    <SelectSeparator />
                    <SelectItem
                      v-for="language in spokenLanguages"
                      :key="language.value"
                      :value="language.value"
                      >{{ language.label }}</SelectItem
                    >
                  </SelectContent>
                </Select>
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
          <Button type="submit" form="form-formisch-select">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
