import { Show } from "solid-js"
import { css, props as styleProps } from "@kirana-style/core"
import { createForm } from "../components/tanstack-form"
import { toast } from "solid-sonner"
import * as z from "zod"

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
    bugReportFormPre: css({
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
      minHeight: space[24],
      resize: "none",
    }),
    bugReportFormInputGroupText: css({
      fontVariantNumeric: { "*": null, base: "tabular-nums" },
    }),
  }

  const formSchema = z.object({
    title: z
      .string()
      .min(5, "Bug title must be at least 5 characters.")
      .max(32, "Bug title must be at most 32 characters."),
    description: z
      .string()
      .min(20, "Description must be at least 20 characters.")
      .max(100, "Description must be at most 100 characters."),
  })

  const form = createForm(() => ({
    defaultValues: {
      title: "",
      description: "",
    },
    validators: {
      onSubmit: formSchema,
    },
    onSubmit: async ({ value }) => {
      toast("You submitted the following values:", {
        description: (
          <pre sx={styles.bugReportFormPre}>
            <code>{JSON.stringify(value, null, 2)}</code>
          </pre>
        ),
        position: "bottom-right",
        classNames: {
          toast: styleProps(styles.toast).class ?? "",
          content: styleProps(styles.toastContent).class ?? "",
        },
      })
    },
  }))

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
          <form
            id="bug-report-form"
            onSubmit={(event) => {
              event.preventDefault()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="title">
                {(field) => {
                  const isInvalid = () =>
                    field().state.meta.isTouched && !field().state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid()}>
                      <FieldLabel for={field().name}>Bug Title</FieldLabel>
                      <Input
                        id={field().name}
                        name={field().name}
                        value={field().state.value}
                        onBlur={() => field().handleBlur()}
                        onInput={(event) =>
                          field().handleChange(event.currentTarget.value)
                        }
                        aria-invalid={isInvalid() ? "true" : "false"}
                        placeholder="Login button not working on mobile"
                        autocomplete="off"
                      />
                      <Show when={isInvalid()}>
                        <FieldError errors={field().state.meta.errors} />
                      </Show>
                    </Field>
                  )
                }}
              </form.Field>
              <form.Field name="description">
                {(field) => {
                  const isInvalid = () =>
                    field().state.meta.isTouched && !field().state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid()}>
                      <FieldLabel for={field().name}>Description</FieldLabel>
                      <InputGroup>
                        <InputGroupTextarea
                          id={field().name}
                          name={field().name}
                          value={field().state.value}
                          onBlur={() => field().handleBlur()}
                          onInput={(
                            event: InputEvent & {
                              currentTarget: HTMLTextAreaElement
                            }
                          ) => field().handleChange(event.currentTarget.value)}
                          placeholder="I'm having an issue with the login button on mobile."
                          rows={6}
                          sx={styles.bugReportFormInputGroupTextarea}
                          aria-invalid={isInvalid() ? "true" : "false"}
                        />
                        <InputGroupAddon align="block-end">
                          <InputGroupText
                            sx={styles.bugReportFormInputGroupText}
                          >
                            {field().state.value.length}/100 characters
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                      <FieldDescription>
                        Include steps to reproduce, expected behavior, and what
                        actually happened.
                      </FieldDescription>
                      <Show when={isInvalid()}>
                        <FieldError errors={field().state.meta.errors} />
                      </Show>
                    </Field>
                  )
                }}
              </form.Field>
            </FieldGroup>
          </form>
        </CardContent>
        <CardFooter>
          <Field orientation="horizontal">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
            >
              Reset
            </Button>
            <Button type="submit" form="bug-report-form">
              Submit
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  )
}
