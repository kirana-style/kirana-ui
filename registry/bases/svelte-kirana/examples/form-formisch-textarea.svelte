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

  const FormSchema = v.object({
    about: v.pipe(
      v.string(),
      v.minLength(10, "Please provide at least 10 characters."),
      v.maxLength(200, "Please keep it under 200 characters.")
    ),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      about: "",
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
    <CardHeader>
      <CardTitle>Personalization</CardTitle>
      <CardDescription>
        Customize your experience by telling us more about yourself.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-textarea" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["about"]}>
            {#snippet children(field)}
              <Field data-invalid={field.errors !== null}>
                <FieldLabel for="form-formisch-textarea-about">
                  More about you
                </FieldLabel>
                <Textarea
                  {...field.props}
                  id="form-formisch-textarea-about"
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  placeholder="I'm a software engineer..."
                  sx={styles.textarea}
                />
                <FieldDescription>
                  Tell us more about yourself. This will be used to help us
                  personalize your experience.
                </FieldDescription>
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </Field>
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
        <Button type="submit" form="form-formisch-textarea">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
