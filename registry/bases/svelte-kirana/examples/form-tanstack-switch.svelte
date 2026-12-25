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
  } from "../ui/field"
  import { Switch } from "../ui/switch"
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
      maxWidth: { [breakpoint.sm]: containerSize.md },
    }),
  }

  const formSchema = z.object({
    twoFactor: z.boolean().refine((val) => val === true, {
      message: "It is highly recommended to enable two-factor authentication.",
    }),
  })

  const form = createForm(() => ({
    defaultValues: {
      twoFactor: false,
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
  <Card sx={styles.card}>
    <CardHeader>
      <CardTitle>Security Settings</CardTitle>
      <CardDescription>
        Manage your account security preferences.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <form
        id="form-tanstack-switch"
        onsubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="twoFactor">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <Field orientation="horizontal" data-invalid={isInvalid}>
                <FieldContent>
                  <FieldLabel for="form-tanstack-switch-twoFactor">
                    Multi-factor authentication
                  </FieldLabel>
                  <FieldDescription>
                    Enable multi-factor authentication to secure your account.
                  </FieldDescription>
                  {#if isInvalid}
                    <FieldError errors={field.state.meta.errors} />
                  {/if}
                </FieldContent>
                <Switch
                  id="form-tanstack-switch-twoFactor"
                  name={field.name}
                  checked={field.state.value}
                  onCheckedChange={(details: { checked: boolean }) =>
                    field.handleChange(details.checked)
                  }
                  aria-invalid={isInvalid}
                />
              </Field>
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
        <Button type="submit" form="form-tanstack-switch">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
