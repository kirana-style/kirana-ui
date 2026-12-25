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
  formTanstackRadioGroupCard: css({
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

const formSchema = z.object({
  plan: z.string().min(1, "You must select a subscription plan to continue."),
})

const form = useForm({
  defaultValues: {
    plan: "",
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
    <Card :sx="styles.formTanstackRadioGroupCard">
      <CardHeader>
        <CardTitle>Subscription Plan</CardTitle>
        <CardDescription
          >See pricing and features for each plan.</CardDescription
        >
      </CardHeader>
      <CardContent>
        <form
          id="form-tanstack-radiogroup"
          @submit.prevent="form.handleSubmit()"
        >
          <FieldGroup>
            <form.Field name="plan" v-slot="{ field }">
              <FieldSet>
                <FieldLegend>Plan</FieldLegend>
                <FieldDescription>
                  You can upgrade or downgrade your plan at any time.
                </FieldDescription>
                <RadioGroup
                  :name="field.name"
                  :model-value="field.state.value"
                  @update:model-value="
                    (value: string | null | undefined) =>
                      field.handleChange(value ?? '')
                  "
                >
                  <FieldLabel
                    v-for="plan in plans"
                    :key="plan.id"
                    :for="`form-tanstack-radiogroup-${plan.id}`"
                  >
                    <Field
                      orientation="horizontal"
                      :data-invalid="isInvalid(field)"
                    >
                      <FieldContent>
                        <FieldTitle>{{ plan.title }}</FieldTitle>
                        <FieldDescription>{{
                          plan.description
                        }}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        :value="plan.id"
                        :id="`form-tanstack-radiogroup-${plan.id}`"
                        :aria-invalid="isInvalid(field)"
                      />
                    </Field>
                  </FieldLabel>
                </RadioGroup>
                <FieldError
                  v-if="isInvalid(field)"
                  :errors="field.state.meta.errors"
                />
              </FieldSet>
            </form.Field>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="button" variant="outline" @click="form.reset()">
            Reset
          </Button>
          <Button type="submit" form="form-tanstack-radiogroup">Save</Button>
        </Field>
      </CardFooter>
    </Card>
  </div>
</template>
