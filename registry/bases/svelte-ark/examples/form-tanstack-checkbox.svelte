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

  const formSchema = z.object({
    responses: z.boolean(),
    tasks: z
      .array(z.string())
      .min(1, "Please select at least one notification type.")
      .refine(
        (value) => value.every((task) => tasks.some((t) => t.id === task)),
        {
          message: "Invalid notification type selected.",
        }
      ),
  })

  const form = createForm(() => ({
    defaultValues: {
      responses: true,
      tasks: [] as string[],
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
    <CardHeader>
      <CardTitle>Notifications</CardTitle>
      <CardDescription>Manage your notification preferences.</CardDescription>
    </CardHeader>
    <CardContent>
      <form
        id="form-tanstack-checkbox"
        onsubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="responses">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <div>
                <FieldSet>
                  <FieldLegend variant="label">Responses</FieldLegend>
                  <FieldDescription>
                    Get notified for requests that take time, like research or
                    image generation.
                  </FieldDescription>
                  <FieldGroup data-slot="checkbox-group">
                    <Field orientation="horizontal" data-invalid={isInvalid}>
                      <Checkbox
                        id="form-tanstack-checkbox-responses"
                        name={field.name}
                        checked={field.state.value}
                        onCheckedChange={(details: {
                          checked: boolean | "indeterminate"
                        }) => field.handleChange(details.checked === true)}
                        disabled
                      />
                      <FieldLabel
                        for="form-tanstack-checkbox-responses"
                        sx={styles.fieldLabel}
                      >
                        Push notifications
                      </FieldLabel>
                    </Field>
                  </FieldGroup>
                </FieldSet>
                {#if isInvalid}
                  <FieldError errors={field.state.meta.errors} />
                {/if}
              </div>
            {/snippet}
          </form.Field>
          <FieldSeparator />
          <form.Field name="tasks" mode="array">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <FieldGroup>
                <FieldSet data-invalid={isInvalid}>
                  <FieldLegend variant="label">Tasks</FieldLegend>
                  <FieldDescription>
                    Get notified when tasks you've created have updates.
                  </FieldDescription>
                  <FieldGroup data-slot="checkbox-group">
                    {#each tasks as task (task.id)}
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <Checkbox
                          id={`form-tanstack-checkbox-${task.id}`}
                          name={field.name}
                          aria-invalid={isInvalid}
                          checked={field.state.value.includes(task.id)}
                          onCheckedChange={(details: {
                            checked: boolean | "indeterminate"
                          }) => toggle(field, task.id, details.checked)}
                        />
                        <FieldLabel
                          for={`form-tanstack-checkbox-${task.id}`}
                          sx={styles.fieldLabel2}
                        >
                          {task.label}
                        </FieldLabel>
                      </Field>
                    {/each}
                  </FieldGroup>
                </FieldSet>
                {#if isInvalid}
                  <FieldError errors={field.state.meta.errors} />
                {/if}
              </FieldGroup>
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
        <Button type="submit" form="form-tanstack-checkbox">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
