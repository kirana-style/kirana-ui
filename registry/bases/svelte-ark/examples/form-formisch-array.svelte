<script lang="ts">
  import {
    createForm,
    FieldArray,
    Field as FormischField,
    Form,
    insert,
    remove,
    reset,
  } from "@formisch/svelte"
  import type { SubmitHandler } from "@formisch/svelte"
  import { css, props as styleProps } from "@kirana-style/core"
  import { toast } from "svelte-sonner"
  import * as v from "valibot"

  import IconPlaceholder from "../../../icons/IconPlaceholder.svelte"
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
    FieldLegend,
    FieldSet,
  } from "../ui/field"
  import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
  } from "../ui/input-group"
  import { cardCtx } from "../../../core/context"
  import { breakpoint, containerSize, space } from "../../../core/scales"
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
      maxWidth: { [breakpoint.sm]: containerSize.md },
    }),
    cardHeader: css({
      borderBottomWidth: { "*": null, base: "1px" },
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderBottomColor: theme.border,
      borderStyle: { "*": null, base: "solid" },
      // The header's `[.border-b]:pb-(--card-spacing)`, which a class name cannot reach here.
      paddingBlockEnd: cardCtx.spacing,
    }),
    fieldSet: css({
      gap: { "*": null, base: space[4] },
    }),
    fieldGroup: css({
      gap: { "*": null, base: space[4] },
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

  const FormSchema = v.object({
    emails: v.pipe(
      v.array(
        v.object({
          address: v.pipe(
            v.string(),
            v.nonEmpty("Enter an email address."),
            v.email("Enter a valid email address.")
          ),
        })
      ),
      v.minLength(1, "Add at least one email address."),
      v.maxLength(5, "You can add up to 5 email addresses.")
    ),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      emails: [{ address: "" }, { address: "" }],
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
  <Card sx={styles.card}>
    <CardHeader sx={styles.cardHeader}>
      <CardTitle>Contact Emails</CardTitle>
      <CardDescription>Manage your contact email addresses.</CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-array" onsubmit={handleSubmit}>
        <FieldArray of={form} path={["emails"]}>
          {#snippet children(fieldArray)}
            <FieldSet sx={styles.fieldSet}>
              <FieldLegend variant="label">Email Addresses</FieldLegend>
              <FieldDescription>
                Add up to 5 email addresses where we can contact you.
              </FieldDescription>
              <FieldGroup sx={styles.fieldGroup}>
                {#each fieldArray.items as item, index (item)}
                  <FormischField of={form} path={["emails", index, "address"]}>
                    {#snippet children(field)}
                      <Field
                        orientation="horizontal"
                        data-invalid={field.errors !== null}
                      >
                        <FieldContent>
                          <InputGroup>
                            <InputGroupInput
                              {...field.props}
                              id={`form-formisch-array-email-${index}`}
                              value={field.input ?? ""}
                              aria-invalid={field.errors !== null}
                              placeholder="name@example.com"
                              type="email"
                              autocomplete="email"
                            />
                            {#if fieldArray.items.length > 1}
                              <InputGroupAddon align="inline-end">
                                <InputGroupButton
                                  type="button"
                                  variant="ghost"
                                  size="icon-xs"
                                  onclick={() =>
                                    remove(form, {
                                      path: ["emails"],
                                      at: index,
                                    })
                                  }
                                  aria-label={`Remove email ${index + 1}`}
                                >
                                  <IconPlaceholder
                                    lucide="XIcon"
                                    tabler="IconX"
                                    hugeicons="Cancel01Icon"
                                    phosphor="XIcon"
                                    remixicon="RiCloseLine"
                                  />
                                </InputGroupButton>
                              </InputGroupAddon>
                            {/if}
                          </InputGroup>
                          {#if field.errors}
                            <FieldError errors={messages(field.errors)} />
                          {/if}
                        </FieldContent>
                      </Field>
                    {/snippet}
                  </FormischField>
                {/each}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onclick={() =>
                    insert(form, {
                      path: ["emails"],
                      initialInput: { address: "" },
                    })
                  }
                  disabled={fieldArray.items.length >= 5}
                >
                  Add Email Address
                </Button>
              </FieldGroup>
              {#if fieldArray.errors}
                <FieldError errors={messages(fieldArray.errors)} />
              {/if}
            </FieldSet>
          {/snippet}
        </FieldArray>
      </Form>
    </CardContent>
    <CardFooter sx={styles.cardFooter}>
      <Field orientation="horizontal">
        <Button type="button" variant="outline" onclick={() => reset(form)}>
          Reset
        </Button>
        <Button type="submit" form="form-formisch-array">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
