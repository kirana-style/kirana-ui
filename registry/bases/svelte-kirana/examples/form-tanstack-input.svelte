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
    FieldDescription,
    FieldError,
    FieldGroup,
    FieldLabel,
  } from "../ui/field"
  import { Input } from "../ui/input"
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
    username: z
      .string()
      .min(3, "Username must be at least 3 characters.")
      .max(10, "Username must be at most 10 characters.")
      .regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores."
      ),
  })

  const form = createForm(() => ({
    defaultValues: {
      username: "",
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
      <CardTitle>Profile Settings</CardTitle>
      <CardDescription>Update your profile information below.</CardDescription>
    </CardHeader>
    <CardContent>
      <form
        id="form-tanstack-input"
        onsubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="username">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <Field data-invalid={isInvalid}>
                <FieldLabel for="form-tanstack-input-username">
                  Username
                </FieldLabel>
                <Input
                  id="form-tanstack-input-username"
                  name={field.name}
                  value={field.state.value}
                  onblur={field.handleBlur}
                  oninput={(event) =>
                    field.handleChange(event.currentTarget.value)
                  }
                  aria-invalid={isInvalid}
                  placeholder="kirana"
                  autocomplete="username"
                />
                <FieldDescription>
                  This is your public display name. Must be between 3 and 10
                  characters. Must only contain letters, numbers, and
                  underscores.
                </FieldDescription>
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
      <Field orientation="horizontal">
        <Button type="button" variant="outline" onclick={() => form.reset()}>
          Reset
        </Button>
        <Button type="submit" form="form-tanstack-input">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
