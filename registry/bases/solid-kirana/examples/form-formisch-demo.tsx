import {
  Form,
  Field as FormischField,
  reset,
  createForm,
} from "@formisch/solid/v2"
import type { SubmitHandler } from "@formisch/solid/v2"
import { toast } from "solid-sonner"
import * as v from "valibot"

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
import { css, props as styleProps } from "@kirana-style/core"
import { breakpoint, containerSize, space } from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"

export default function BugReportForm() {
  const styles = {
    // The toast upstream's demos raise: `rounded-[calc(var(--radius)+4px)]`, its content
    // `flex flex-col gap-2`.
    toast: css({ "--border-radius": `calc(${radius.lg} + 4px)` }),
    toastContent: css({
      display: "flex",
      flexDirection: "column",
      gap: space[2],
    }),
    handleSubmitPre: css({
      // `bg-code text-code-foreground`: upstream's site's code surface.
      backgroundColor: alpha.muted50,
      color: `light-dark(${theme.foreground}, ${theme.mutedForeground})`,
      marginTop: space[2],
      width: "320px",
      overflowX: "auto",
      borderRadius: radius.md,
      padding: space[4],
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
      description: (
        <pre sx={styles.handleSubmitPre}>
          <code>{JSON.stringify(output, null, 2)}</code>
        </pre>
      ),
      position: "bottom-right",
      classNames: {
        toast: styleProps(styles.toast).class ?? "",
        content: styleProps(styles.toastContent).class ?? "",
      },
    })
  }

  return (
    <div sx={page.example}>
      <Card sx={styles.bugReportFormCard}>
        <CardHeader>
          <CardTitle>Bug Report</CardTitle>
          <CardDescription>
            Help us improve by reporting bugs you encounter.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form of={form} id="form-formisch-demo" onSubmit={handleSubmit}>
            <FieldGroup>
              <FormischField of={form} path={["title"]}>
                {(field) => (
                  <Field data-invalid={field.errors !== null}>
                    <FieldLabel for="form-formisch-demo-title">
                      Bug Title
                    </FieldLabel>
                    <Input
                      {...field.props}
                      id="form-formisch-demo-title"
                      value={field.input ?? ""}
                      aria-invalid={field.errors !== null ? "true" : "false"}
                      placeholder="Login button not working on mobile"
                      autocomplete="off"
                    />
                    {field.errors && (
                      <FieldError
                        errors={field.errors.map((message) => ({ message }))}
                      />
                    )}
                  </Field>
                )}
              </FormischField>
              <FormischField of={form} path={["description"]}>
                {(field) => (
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
                        aria-invalid={field.errors !== null ? "true" : "false"}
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
                    {field.errors && (
                      <FieldError
                        errors={field.errors.map((message) => ({ message }))}
                      />
                    )}
                  </Field>
                )}
              </FormischField>
            </FieldGroup>
          </Form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button type="button" variant="outline" onClick={() => reset(form)}>
              Reset
            </Button>
            <Button type="submit" form="form-formisch-demo">
              Submit
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  )
}
