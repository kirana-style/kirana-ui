<script lang="ts">
  import { css, props as styleProps } from "@kirana-style/core"
  import { createForm } from "@tanstack/svelte-form"
  import { toast } from "svelte-sonner"
  import * as z from "zod"

  import SubmittedValues from "../components/SubmittedValues.svelte"
  import { Button } from "../ui/button"
  import { Card, CardContent, CardFooter } from "../ui/card"
  import { Checkbox } from "../ui/checkbox"
  import {
    Field,
    FieldContent,
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
    FieldTitle,
  } from "../ui/field"
  import { RadioGroup, RadioGroupItem } from "../ui/radio-group"
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "../ui/select"
  import { Switch } from "../ui/switch"
  import { containerSize, space } from "../../../core/scales"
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
      maxWidth: { "*": null, base: containerSize.sm },
    }),
    field: css({
      justifyContent: { "*": null, base: "flex-end" },
    }),
  }

  const addons = [
    {
      id: "analytics",
      title: "Analytics",
      description: "Advanced analytics and reporting",
    },
    {
      id: "backup",
      title: "Backup",
      description: "Automated daily backups",
    },
    {
      id: "support",
      title: "Priority Support",
      description: "24/7 premium customer support",
    },
  ] as const

  /** What the trigger shows for each value: the select reads it from `items`. */
  const billingPeriods = [
    { label: "Monthly", value: "monthly" },
    { label: "Yearly", value: "yearly" },
  ]

  const formSchema = z.object({
    plan: z
      .string({
        error: "Please select a subscription plan",
      })
      .min(1, "Please select a subscription plan")
      .refine((value) => value === "basic" || value === "pro", {
        message: "Invalid plan selection. Please choose Basic or Pro",
      }),
    billingPeriod: z
      .string({
        error: "Please select a billing period",
      })
      .min(1, "Please select a billing period"),
    addons: z
      .array(z.string())
      .min(1, "Please select at least one add-on")
      .max(3, "You can select up to 3 add-ons")
      .refine(
        (value) => value.every((addon) => addons.some((a) => a.id === addon)),
        {
          message: "You selected an invalid add-on",
        }
      ),
    emailNotifications: z.boolean(),
  })

  const form = createForm(() => ({
    defaultValues: {
      plan: "basic",
      billingPeriod: "monthly",
      addons: [] as string[],
      emailNotifications: false,
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      toast("You submitted the following values:", {
        description: SubmittedValues,
        componentProps: { value },
        position: "bottom-right",
        classes: {
          toast: styleProps(styles.toast).className ?? "",
          content: styleProps(styles.toastContent).className ?? "",
        },
      })
    },
  }))

  /** The list field with `id` added when its box is checked, and taken out when it is not. */
  function toggle(
    field: {
      state: { value: string[] }
      pushValue: (value: string) => void
      removeValue: (index: number) => unknown
    },
    id: string,
    checked: boolean | "indeterminate"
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

<div sx={page.example}>
  <Card sx={styles.card}>
    <CardContent>
      <form
        id="subscription-form"
        onsubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="plan">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <FieldSet>
                <FieldLegend>Subscription Plan</FieldLegend>
                <FieldDescription>
                  Choose your subscription plan.
                </FieldDescription>
                <RadioGroup
                  name={field.name}
                  value={field.state.value}
                  onValueChange={(details: { value: string | null }) =>
                    field.handleChange(details.value ?? "")
                  }
                >
                  <FieldLabel for="basic">
                    <Field orientation="horizontal" data-invalid={isInvalid}>
                      <FieldContent>
                        <FieldTitle>Basic</FieldTitle>
                        <FieldDescription>
                          For individuals and small teams
                        </FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        value="basic"
                        id="basic"
                        aria-invalid={isInvalid}
                      />
                    </Field>
                  </FieldLabel>
                  <FieldLabel for="pro">
                    <Field orientation="horizontal" data-invalid={isInvalid}>
                      <FieldContent>
                        <FieldTitle>Pro</FieldTitle>
                        <FieldDescription>
                          For businesses with higher demands
                        </FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        value="pro"
                        id="pro"
                        aria-invalid={isInvalid}
                      />
                    </Field>
                  </FieldLabel>
                </RadioGroup>
                {#if isInvalid}
                  <FieldError errors={field.state.meta.errors} />
                {/if}
              </FieldSet>
            {/snippet}
          </form.Field>
          <FieldSeparator />
          <form.Field name="billingPeriod">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <Field data-invalid={isInvalid}>
                <FieldLabel for={field.name}>Billing Period</FieldLabel>
                <Select
                  items={billingPeriods}
                  name={field.name}
                  bind:value={
                    () => field.state.value,
                    (value) =>
                      field.handleChange(typeof value === "string" ? value : "")
                  }
                  aria-invalid={isInvalid}
                >
                  <SelectTrigger id={field.name}>
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="yearly">Yearly</SelectItem>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Choose how often you want to be billed.
                </FieldDescription>
                {#if isInvalid}
                  <FieldError errors={field.state.meta.errors} />
                {/if}
              </Field>
            {/snippet}
          </form.Field>
          <FieldSeparator />
          <form.Field name="addons" mode="array">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <FieldSet>
                <FieldLegend>Add-ons</FieldLegend>
                <FieldDescription>
                  Select additional features you'd like to include.
                </FieldDescription>
                <FieldGroup data-slot="checkbox-group">
                  {#each addons as addon (addon.id)}
                    <Field orientation="horizontal" data-invalid={isInvalid}>
                      <Checkbox
                        id={addon.id}
                        name={field.name}
                        aria-invalid={isInvalid}
                        checked={field.state.value.includes(addon.id)}
                        onCheckedChange={(details: {
                          checked: boolean | "indeterminate"
                        }) => toggle(field, addon.id, details.checked)}
                      />
                      <FieldContent>
                        <FieldLabel for={addon.id}>{addon.title}</FieldLabel>
                        <FieldDescription>{addon.description}</FieldDescription>
                      </FieldContent>
                    </Field>
                  {/each}
                </FieldGroup>
                {#if isInvalid}
                  <FieldError errors={field.state.meta.errors} />
                {/if}
              </FieldSet>
            {/snippet}
          </form.Field>
          <FieldSeparator />
          <form.Field name="emailNotifications">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <Field orientation="horizontal" data-invalid={isInvalid}>
                <FieldContent>
                  <FieldLabel for={field.name}>Email Notifications</FieldLabel>
                  <FieldDescription>
                    Receive email updates about your subscription
                  </FieldDescription>
                </FieldContent>
                <Switch
                  id={field.name}
                  name={field.name}
                  checked={field.state.value}
                  onCheckedChange={(details: { checked: boolean }) =>
                    field.handleChange(details.checked)
                  }
                  aria-invalid={isInvalid}
                />
                {#if isInvalid}
                  <FieldError errors={field.state.meta.errors} />
                {/if}
              </Field>
            {/snippet}
          </form.Field>
        </FieldGroup>
      </form>
    </CardContent>
    <CardFooter>
      <Field orientation="horizontal" sx={styles.field}>
        <Button type="submit" form="subscription-form">Save Preferences</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
