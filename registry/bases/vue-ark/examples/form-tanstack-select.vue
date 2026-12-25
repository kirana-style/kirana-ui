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

const formSchema = z.object({
  language: z
    .string()
    .min(1, "Please select your spoken language.")
    .refine((val) => val !== "auto", {
      message:
        "Auto-detection is not allowed. Please select a specific language.",
    }),
})

const form = useForm({
  defaultValues: {
    language: "",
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
        <CardTitle>Language Preferences</CardTitle>
        <CardDescription
          >Select your preferred spoken language.</CardDescription
        >
      </CardHeader>
      <CardContent>
        <form id="form-tanstack-select" @submit.prevent="form.handleSubmit()">
          <FieldGroup>
            <form.Field name="language" v-slot="{ field }">
              <Field orientation="responsive" :data-invalid="isInvalid(field)">
                <FieldContent>
                  <FieldLabel for="form-tanstack-select-language"
                    >Spoken Language</FieldLabel
                  >
                  <FieldDescription>
                    For best results, select the language you speak.
                  </FieldDescription>
                  <FieldError
                    v-if="isInvalid(field)"
                    :errors="field.state.meta.errors"
                  />
                </FieldContent>
                <Select
                  :items="languageItems"
                  :name="field.name"
                  :model-value="field.state.value"
                  @update:model-value="
                    (value) =>
                      field.handleChange(typeof value === 'string' ? value : '')
                  "
                >
                  <SelectTrigger
                    id="form-tanstack-select-language"
                    :aria-invalid="isInvalid(field)"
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
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" @click="form.reset()">
            Reset
          </Button>
          <Button type="submit" form="form-tanstack-select">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
