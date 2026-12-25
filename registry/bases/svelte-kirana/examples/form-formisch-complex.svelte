<script lang="ts">
  import {
    createForm,
    Field as FormischField,
    Form,
    reset,
  } from "@formisch/svelte"
  import type { SubmitHandler } from "@formisch/svelte"
  import { css, props as styleProps } from "@kirana-style/core"
  import { toast } from "svelte-sonner"
  import * as v from "valibot"

  import SubmittedValues from "../components/SubmittedValues.svelte"
  import { Button } from "../ui/button"
  import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
  } from "../ui/card"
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
  import { cardCtx } from "../../../core/context"
  import { containerSize, space } from "../../../core/scales"
  import { radius, theme } from "../../../core/tokens"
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
    cardHeader: css({
      borderBottomWidth: { "*": null, base: "1px" },
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderBottomColor: theme.border,
      borderStyle: { "*": null, base: "solid" },
      // The header's `[.border-b]:pb-(--card-spacing)`, which a class name cannot reach here.
      paddingBlockEnd: cardCtx.spacing,
    }),
    cardFooter: css({
      borderStyle: { "*": null, base: "solid" },
      borderTopWidth: { "*": null, base: "1px" },
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderTopColor: theme.border,
      // The footer's `[.border-t]:pt-(--card-spacing)`, which a class name cannot reach here.
      paddingBlockStart: cardCtx.spacing,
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

  const FormSchema = v.object({
    plan: v.pipe(
      v.string(),
      v.minLength(1, "Please select a subscription plan"),
      v.check(
        (value) => value === "basic" || value === "pro",
        "Invalid plan selection. Please choose Basic or Pro"
      )
    ),
    billingPeriod: v.pipe(
      v.string(),
      v.minLength(1, "Please select a billing period")
    ),
    addons: v.pipe(
      v.array(v.string()),
      v.minLength(1, "Please select at least one add-on"),
      v.maxLength(3, "You can select up to 3 add-ons"),
      v.check(
        (value) => value.every((addon) => addons.some((a) => a.id === addon)),
        "You selected an invalid add-on"
      )
    ),
    emailNotifications: v.boolean(),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      plan: "basic",
      billingPeriod: "",
      addons: [],
      emailNotifications: false,
    },
  })

  const handleSubmit: SubmitHandler<typeof FormSchema> = (output) => {
    toast("You submitted the following values:", {
      description: SubmittedValues,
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

  /** `list` with `id` in it once its box is checked, and without it once it is not. */
  const toggled = (
    list: readonly string[],
    id: string,
    checked: boolean | "indeterminate"
  ) => (checked === true ? [...list, id] : list.filter((value) => value !== id))
</script>

<div sx={page.example}>
  <Card sx={styles.card}>
    <CardHeader sx={styles.cardHeader}>
      <CardTitle>You're almost there!</CardTitle>
      <CardDescription>
        Choose your subscription plan and billing period.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-complex" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["plan"]}>
            {#snippet children(field)}
              <FieldSet data-invalid={field.errors !== null}>
                <FieldLegend variant="label">Subscription Plan</FieldLegend>
                <FieldDescription>
                  Choose your subscription plan.
                </FieldDescription>
                <RadioGroup
                  value={field.input ?? ""}
                  onValueChange={(details: { value: string | null }) =>
                    field.onInput(details.value ?? "")
                  }
                  aria-invalid={field.errors !== null}
                >
                  <FieldLabel for="form-formisch-complex-basic">
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>Basic</FieldTitle>
                        <FieldDescription>
                          For individuals and small teams
                        </FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        value="basic"
                        id="form-formisch-complex-basic"
                      />
                    </Field>
                  </FieldLabel>
                  <FieldLabel for="form-formisch-complex-pro">
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle>Pro</FieldTitle>
                        <FieldDescription>
                          For businesses with higher demands
                        </FieldDescription>
                      </FieldContent>
                      <RadioGroupItem
                        value="pro"
                        id="form-formisch-complex-pro"
                      />
                    </Field>
                  </FieldLabel>
                </RadioGroup>
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </FieldSet>
            {/snippet}
          </FormischField>
          <FieldSeparator />
          <FormischField of={form} path={["billingPeriod"]}>
            {#snippet children(field)}
              <Field data-invalid={field.errors !== null}>
                <FieldLabel for="form-formisch-complex-billingPeriod">
                  Billing Period
                </FieldLabel>
                <Select
                  items={billingPeriods}
                  bind:value={
                    () => field.input ?? "",
                    (value) =>
                      field.onInput(typeof value === "string" ? value : "")
                  }
                >
                  <SelectTrigger
                    id="form-formisch-complex-billingPeriod"
                    aria-invalid={field.errors !== null}
                  >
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
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </Field>
            {/snippet}
          </FormischField>
          <FieldSeparator />
          <FormischField of={form} path={["addons"]}>
            {#snippet children(field)}
              <FieldSet>
                <FieldLegend>Add-ons</FieldLegend>
                <FieldDescription>
                  Select additional features you'd like to include.
                </FieldDescription>
                <FieldGroup data-slot="checkbox-group">
                  {#each addons as addon (addon.id)}
                    <Field
                      orientation="horizontal"
                      data-invalid={field.errors !== null}
                    >
                      <Checkbox
                        id={`form-formisch-complex-${addon.id}`}
                        aria-invalid={field.errors !== null}
                        checked={(field.input ?? []).includes(addon.id)}
                        onCheckedChange={(details: {
                          checked: boolean | "indeterminate"
                        }) =>
                          field.onInput(
                            toggled(
                              field.input ?? [],
                              addon.id,
                              details.checked
                            )
                          )
                        }
                      />
                      <FieldContent>
                        <FieldLabel for={`form-formisch-complex-${addon.id}`}>
                          {addon.title}
                        </FieldLabel>
                        <FieldDescription>{addon.description}</FieldDescription>
                      </FieldContent>
                    </Field>
                  {/each}
                </FieldGroup>
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </FieldSet>
            {/snippet}
          </FormischField>
          <FieldSeparator />
          <FormischField of={form} path={["emailNotifications"]}>
            {#snippet children(field)}
              <Field
                orientation="horizontal"
                data-invalid={field.errors !== null}
              >
                <FieldContent>
                  <FieldLabel for="form-formisch-complex-emailNotifications">
                    Email Notifications
                  </FieldLabel>
                  <FieldDescription>
                    Receive email updates about your subscription
                  </FieldDescription>
                </FieldContent>
                <Switch
                  id="form-formisch-complex-emailNotifications"
                  checked={field.input ?? false}
                  onCheckedChange={(details: { checked: boolean }) =>
                    field.onInput(details.checked)
                  }
                  aria-invalid={field.errors !== null}
                />
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </Field>
            {/snippet}
          </FormischField>
        </FieldGroup>
      </Form>
    </CardContent>
    <CardFooter sx={styles.cardFooter}>
      <Field>
        <Button type="submit" form="form-formisch-complex">
          Save Preferences
        </Button>
        <Button type="button" variant="outline" onclick={() => reset(form)}>
          Reset
        </Button>
      </Field>
    </CardFooter>
  </Card>
</div>
