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

  const FormSchema = v.object({
    twoFactor: v.pipe(
      v.boolean(),
      v.check(
        (value) => value === true,
        "It is highly recommended to enable two-factor authentication."
      )
    ),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      twoFactor: false,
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
      <CardTitle>Security Settings</CardTitle>
      <CardDescription>
        Manage your account security preferences.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-switch" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["twoFactor"]}>
            {#snippet children(field)}
              <Field
                orientation="horizontal"
                data-invalid={field.errors !== null}
              >
                <FieldContent>
                  <FieldLabel for="form-formisch-switch-twoFactor">
                    Multi-factor authentication
                  </FieldLabel>
                  <FieldDescription>
                    Enable multi-factor authentication to secure your account.
                  </FieldDescription>
                  {#if field.errors}
                    <FieldError errors={messages(field.errors)} />
                  {/if}
                </FieldContent>
                <Switch
                  id="form-formisch-switch-twoFactor"
                  checked={field.input ?? false}
                  onCheckedChange={(details: { checked: boolean }) =>
                    field.onInput(details.checked)
                  }
                  aria-invalid={field.errors !== null}
                />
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
        <Button type="submit" form="form-formisch-switch">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
