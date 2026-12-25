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
  import {
    InputGroup,
    InputGroupAddon,
    InputGroupText,
    InputGroupTextarea,
  } from "../ui/input-group"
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
    bugReportFormCard: css({
      width: { "*": null, base: "100%" },
      maxWidth: { [breakpoint.sm]: containerSize.md },
    }),
    bugReportFormInputGroupTextarea: css({
      minHeight: { "*": null, base: space[24] },
      resize: { "*": null, base: "none" },
    }),
    bugReportFormInputGroupText: css({
      fontVariantNumeric: { "*": null, base: "tabular-nums" },
    }),
  }

  const FormSchema = v.object({
    title: v.pipe(
      v.string(),
      v.minLength(5, "Bug title must be at least 5 characters."),
      v.maxLength(32, "Bug title must be at most 32 characters.")
    ),
    description: v.pipe(
      v.string(),
      v.minLength(20, "Description must be at least 20 characters."),
      v.maxLength(100, "Description must be at most 100 characters.")
    ),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      title: "",
      description: "",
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
  <Card sx={styles.bugReportFormCard}>
    <CardHeader>
      <CardTitle>Bug Report</CardTitle>
      <CardDescription>
        Help us improve by reporting bugs you encounter.
      </CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-demo" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["title"]}>
            {#snippet children(field)}
              <Field data-invalid={field.errors !== null}>
                <FieldLabel for="form-formisch-demo-title">
                  Bug Title
                </FieldLabel>
                <Input
                  {...field.props}
                  id="form-formisch-demo-title"
                  value={field.input ?? ""}
                  aria-invalid={field.errors !== null}
                  placeholder="Login button not working on mobile"
                  autocomplete="off"
                />
                {#if field.errors}
                  <FieldError errors={messages(field.errors)} />
                {/if}
              </Field>
            {/snippet}
          </FormischField>
          <FormischField of={form} path={["description"]}>
            {#snippet children(field)}
              <Field data-invalid={field.errors !== null}>
                <FieldLabel for="form-formisch-demo-description">
                  Description
                </FieldLabel>
                <InputGroup>
                  <InputGroupTextarea
                    {...field.props}
                    id="form-formisch-demo-description"
                    value={field.input ?? ""}
                    placeholder="I'm having an issue with the login button on mobile."
                    rows={6}
                    sx={styles.bugReportFormInputGroupTextarea}
                    aria-invalid={field.errors !== null}
                  />
                  <InputGroupAddon align="block-end">
                    <InputGroupText sx={styles.bugReportFormInputGroupText}>
                      {(field.input ?? "").length}/100 characters
                    </InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
                <FieldDescription>
                  Include steps to reproduce, expected behavior, and what
                  actually happened.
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
        <Button type="submit" form="form-formisch-demo">Submit</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
