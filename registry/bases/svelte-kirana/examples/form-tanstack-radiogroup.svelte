<script lang="ts">
  import { css, props as styleProps } from "@kirana-style/core"
  import { createForm } from "@tanstack/svelte-form"
  import { toast } from "svelte-sonner"
  import * as z from "zod"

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

  const form = createForm(() => ({
    defaultValues: {
      plan: "",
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
</script>

<div sx={page.example}>
  <Card sx={styles.formTanstackRadioGroupCard}>
    <CardHeader>
      <CardTitle>Subscription Plan</CardTitle>
      <CardDescription>See pricing and features for each plan.</CardDescription>
    </CardHeader>
    <CardContent>
      <form
        id="form-tanstack-radiogroup"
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
                <FieldLegend>Plan</FieldLegend>
                <FieldDescription>
                  You can upgrade or downgrade your plan at any time.
                </FieldDescription>
                <RadioGroup
                  name={field.name}
                  value={field.state.value}
                  onValueChange={(details: { value: string | null }) =>
                    field.handleChange(details.value ?? "")
                  }
                >
                  {#each plans as plan (plan.id)}
                    <FieldLabel for={`form-tanstack-radiogroup-${plan.id}`}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <FieldContent>
                          <FieldTitle>{plan.title}</FieldTitle>
                          <FieldDescription>
                            {plan.description}
                          </FieldDescription>
                        </FieldContent>
                        <RadioGroupItem
                          value={plan.id}
                          id={`form-tanstack-radiogroup-${plan.id}`}
                          aria-invalid={isInvalid}
                        />
                      </Field>
                    </FieldLabel>
                  {/each}
                </RadioGroup>
                {#if isInvalid}
                  <FieldError errors={field.state.meta.errors} />
                {/if}
              </FieldSet>
            {/snippet}
          </form.Field>
        </FieldGroup>
      </form>
    </CardContent>
    <CardFooter>
      <Field orientation="horizontal">
        <Button type="button" variant="outline" onclick={() => form.reset()}>
          Reset
        </Button>
        <Button type="submit" form="form-tanstack-radiogroup">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
