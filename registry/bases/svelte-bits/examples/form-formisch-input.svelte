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

  const FormSchema = v.object({
    username: v.pipe(
      v.string(),
      v.minLength(3, "Username must be at least 3 characters."),
      v.maxLength(10, "Username must be at most 10 characters."),
      v.regex(
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores."
      )
    ),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      username: "",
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
      <CardTitle>Profile Settings</CardTitle>
      <CardDescription>Update your profile information below.</CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-input" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["username"]}>
            {#snippet children(field)}
              <Field data-invalid={field.errors !== null}>
                <FieldLabel for="form-formisch-input-username">
                  Username
                </FieldLabel>
                <Input
                  {...field.props}
                  id="form-formisch-input-username"
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  placeholder="kirana"
                  autocomplete="username"
                />
                <FieldDescription>
                  This is your public display name. Must be between 3 and 10
                  characters. Must only contain letters, numbers, and
                  underscores.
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
        <Button type="submit" form="form-formisch-input">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
