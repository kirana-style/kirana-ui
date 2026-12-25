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

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      plan: "",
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
</script>

<div sx={page.example}>
  <Card sx={styles.formFormischRadioGroupCard}>
    <CardHeader>
      <CardTitle>Subscription Plan</CardTitle>
      <CardDescription>See pricing and features for each plan.</CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-radiogroup" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["plan"]}>
            {#snippet children(field)}
              <FieldSet data-invalid={field.errors !== null}>
                <FieldLegend>Plan</FieldLegend>
                <FieldDescription>
                  You can upgrade or downgrade your plan at any time.
                </FieldDescription>
                <RadioGroup
                  value={field.input ?? ""}
                  onValueChange={(details: { value: string | null }) =>
                    field.onInput(details.value ?? "")
                  }
                  aria-invalid={field.errors !== null}
                >
                  {#each plans as plan (plan.id)}
                    <FieldLabel for={`form-formisch-radiogroup-${plan.id}`}>
                      <Field
                        orientation="horizontal"
                        data-invalid={field.errors !== null}
                      >
                        <FieldContent>
                          <FieldTitle>{plan.title}</FieldTitle>
                          <FieldDescription>
                            {plan.description}
                          </FieldDescription>
                        </FieldContent>
                        <RadioGroupItem
                          value={plan.id}
                          id={`form-formisch-radiogroup-${plan.id}`}
                          aria-invalid={field.errors !== null}
                        />
                      </Field>
                    </FieldLabel>
                  {/each}
                </RadioGroup>
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </FieldSet>
            {/snippet}
          </FormischField>
        </FieldGroup>
      </Form>
    </CardContent>
    <CardFooter>
      <Field orientation="horizontal">
        <Button type="button" variant="outline" onclick={() => reset(form)}>
          Reset
        </Button>
        <Button type="submit" form="form-formisch-radiogroup">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
