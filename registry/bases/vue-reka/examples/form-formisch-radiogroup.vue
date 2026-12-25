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
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "../ui/field"
import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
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
  formFormischRadioGroupCard: css({
    width: { "*": null, base: "100%" },
    maxWidth: { [breakpoint.sm]: containerSize.md },
  }),
}

const plans = [
  {
    id: "starter",
    title: "Starter (100K tokens/month)",
    description: "For everyday use with basic features.",
  },
  {
    id: "pro",
    title: "Pro (1M tokens/month)",
    description: "For advanced AI usage with more features.",
  },
  {
    id: "enterprise",
    title: "Enterprise (Unlimited tokens)",
    description: "For large teams and heavy usage.",
  },
] as const

const FormSchema = v.object({
  plan: v.pipe(
    v.string(),
    v.minLength(1, "You must select a subscription plan to continue.")
  ),
})

const form = useForm({
  schema: FormSchema,
  initialInput: {
    plan: "",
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
    <Card :sx="styles.formFormischRadioGroupCard">
      <CardHeader>
        <CardTitle>Subscription Plan</CardTitle>
        <CardDescription
          >See pricing and features for each plan.</CardDescription
        >
      </CardHeader>
      <CardContent>
        <Form
          :of="form"
          id="form-formisch-radiogroup"
          :on-submit="handleSubmit"
        >
          <FieldGroup>
            <FormischField :of="form" :path="['plan']" v-slot="field">
              <FieldSet :data-invalid="field.errors !== null">
                <FieldLegend>Plan</FieldLegend>
                <FieldDescription>
                  You can upgrade or downgrade your plan at any time.
                </FieldDescription>
                <RadioGroup
                  :model-value="field.input ?? ''"
                  @update:model-value="
                    (value: string | null | undefined) =>
                      (field.input = value ?? '')
                  "
                  :aria-invalid="field.errors !== null"
                >
                  <FieldLabel
                    v-for="plan in plans"
                    :key="plan.id"
                    :for="`form-formisch-radiogroup-${plan.id}`"
                  >
                    <Field
                      orientation="horizontal"
                      :data-invalid="field.errors !== null"
                    >
                      <FieldContent>
                        <FieldTitle>{{ plan.title }}</FieldTitle>
                        <FieldDescription>{{
                          plan.description
                        }}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        :value="plan.id"
                        :id="`form-formisch-radiogroup-${plan.id}`"
                        :aria-invalid="field.errors !== null"
                      />
                    </Field>
                  </FieldLabel>
                </RadioGroup>
                <FieldError
                  v-if="field.errors"
                  :errors="messages(field.errors)"
                />
              </FieldSet>
            </FormischField>
          </FieldGroup>
        </Form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" @click="reset(form)">
            Reset
          </Button>
          <Button type="submit" form="form-formisch-radiogroup">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
