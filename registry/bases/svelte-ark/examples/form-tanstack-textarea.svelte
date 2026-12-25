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
  import { Textarea } from "../ui/textarea"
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
    textarea: css({
      minHeight: "120px",
    }),
  }

  const formSchema = z.object({
    about: z
      .string()
      .min(10, "Please provide at least 10 characters.")
      .max(200, "Please keep it under 200 characters."),
  })

  const form = createForm(() => ({
    defaultValues: {
      about: "",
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
      <CardTitle>Personalization</CardTitle>
      <CardDescription>
        Customize your experience by telling us more about yourself.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <form
        id="form-tanstack-textarea"
        onsubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
      >
        <FieldGroup>
          <form.Field name="about">
            {#snippet children(field)}
              {const isInvalid = $derived(
                field.state.meta.isTouched && !field.state.meta.isValid
              )}
              <Field data-invalid={isInvalid}>
                <FieldLabel for="form-tanstack-textarea-about">
                  More about you
                </FieldLabel>
                <Textarea
                  id="form-tanstack-textarea-about"
                  name={field.name}
                  value={field.state.value}
                  onblur={field.handleBlur}
                  oninput={(event) =>
                    field.handleChange(event.currentTarget.value)
                  }
                  aria-invalid={isInvalid}
                  placeholder="I'm a software engineer..."
                  sx={styles.textarea}
                />
                <FieldDescription>
                  Tell us more about yourself. This will be used to help us
                  personalize your experience.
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
        <Button type="submit" form="form-tanstack-textarea">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
