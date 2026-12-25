import { page } from "../../../styles/page.styles"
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
import { css, props as styleProps } from "@kirana-style/core"
import { breakpoint, containerSize, space } from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"

export default function FormTanstackInput() {
  const styles = {
    // The toast upstream's demos raise: `rounded-[calc(var(--radius)+4px)]`, its content
    // `flex flex-col gap-2`.
    toast: css({ "--border-radius": `calc(${radius.lg} + 4px)` }),
    toastContent: css({
      display: "flex",
      flexDirection: "column",
      gap: space[2],
    }),
    pre: css({
      // `bg-code text-code-foreground`: upstream's site's code surface.
      backgroundColor: alpha.muted50,
      color: `light-dark(${theme.foreground}, ${theme.mutedForeground})`,
      marginTop: space[2],
      width: "320px",
      overflowX: "auto",
      borderRadius: radius.md,
      padding: space[4],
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
        description: (
          <pre sx={styles.pre}>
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
      <Card sx={styles.card}>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>
            Update your profile information below.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="form-tanstack-input"
            onSubmit={(event) => {
              event.preventDefault()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="username">
                {(field) => {
                  const isInvalid = () =>
                    field().state.meta.isTouched && !field().state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid()}>
                      <FieldLabel for="form-tanstack-input-username">
                        Username
                      </FieldLabel>
                      <Input
                        id="form-tanstack-input-username"
                        name={field().name}
                        value={field().state.value}
                        onBlur={() => field().handleBlur()}
                        onInput={(event) =>
                          field().handleChange(event.currentTarget.value)
                        }
                        aria-invalid={isInvalid() ? "true" : "false"}
                        placeholder="kirana"
                        autocomplete="username"
                      />
                      <FieldDescription>
                        This is your public display name. Must be between 3 and
                        10 characters. Must only contain letters, numbers, and
                        underscores.
                      </FieldDescription>
                      {isInvalid() && (
                        <FieldError errors={field().state.meta.errors} />
                      )}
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
            <Button type="submit" form="form-tanstack-input">
              Save
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  )
}
