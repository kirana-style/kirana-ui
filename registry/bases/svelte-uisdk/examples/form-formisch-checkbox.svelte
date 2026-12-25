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
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
    FieldLegend,
    FieldSeparator,
    FieldSet,
  } from "../ui/field"
  import {
    breakpoint,
    containerSize,
    fontWeight,
    space,
  } from "../../../core/scales"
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
      maxWidth: { [breakpoint.sm]: containerSize.md },
    }),
    fieldLabel: css({
      fontWeight: { "*": null, base: fontWeight.normal },
    }),
    fieldLabel2: css({
      fontWeight: { "*": null, base: fontWeight.normal },
    }),
  }

  const tasks = [
    {
      id: "push",
      label: "Push notifications",
    },
    {
      id: "email",
      label: "Email notifications",
    },
  ] as const

  const FormSchema = v.object({
    responses: v.boolean(),
    tasks: v.pipe(
      v.array(v.string()),
      v.minLength(1, "Please select at least one notification type."),
      v.check(
        (value) => value.every((task) => tasks.some((t) => t.id === task)),
        "Invalid notification type selected."
      )
    ),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      responses: true,
      tasks: [],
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
    <CardHeader>
      <CardTitle>Notifications</CardTitle>
      <CardDescription>Manage your notification preferences.</CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-checkbox" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["responses"]}>
            {#snippet children(field)}
              <div>
                <FieldSet data-invalid={field.errors !== null}>
                  <FieldLegend variant="label">Responses</FieldLegend>
                  <FieldDescription>
                    Get notified for requests that take time, like research or
                    image generation.
                  </FieldDescription>
                  <FieldGroup data-slot="checkbox-group">
                    <Field orientation="horizontal">
                      <Checkbox
                        id="form-formisch-checkbox-responses"
                        checked={field.input ?? false}
                        onCheckedChange={(details: {
                          checked: boolean | "indeterminate"
                        }) => field.onInput(details.checked === true)}
                        disabled
                      />
                      <FieldLabel
                        for="form-formisch-checkbox-responses"
                        sx={styles.fieldLabel}
                      >
                        Push notifications
                      </FieldLabel>
                    </Field>
                  </FieldGroup>
                </FieldSet>
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </div>
            {/snippet}
          </FormischField>
          <FieldSeparator />
          <FormischField of={form} path={["tasks"]}>
            {#snippet children(field)}
              <FieldGroup>
                <FieldSet data-invalid={field.errors !== null}>
                  <FieldLegend variant="label">Tasks</FieldLegend>
                  <FieldDescription>
                    Get notified when tasks you've created have updates.
                  </FieldDescription>
                  <FieldGroup data-slot="checkbox-group">
                    {#each tasks as task (task.id)}
                      <Field
                        orientation="horizontal"
                        data-invalid={field.errors !== null}
                      >
                        <Checkbox
                          id={`form-formisch-checkbox-${task.id}`}
                          aria-invalid={field.errors !== null}
                          checked={(field.input ?? []).includes(task.id)}
                          onCheckedChange={(details: {
                            checked: boolean | "indeterminate"
                          }) =>
                            field.onInput(
                              toggled(
                                field.input ?? [],
                                task.id,
                                details.checked
                              )
                            )
                          }
                        />
                        <FieldLabel
                          for={`form-formisch-checkbox-${task.id}`}
                          sx={styles.fieldLabel2}
                        >
                          {task.label}
                        </FieldLabel>
                      </Field>
                    {/each}
                  </FieldGroup>
                </FieldSet>
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </FieldGroup>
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
        <Button type="submit" form="form-formisch-checkbox">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
