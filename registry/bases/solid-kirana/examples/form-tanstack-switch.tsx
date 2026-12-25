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
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "../ui/field"
import { Switch } from "../ui/switch"
import { css, props as styleProps } from "@kirana-style/core"
import { breakpoint, containerSize, space } from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"

export default function FormTanstackSwitch() {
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
          <CardTitle>Security Settings</CardTitle>
          <CardDescription>
            Manage your account security preferences.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="form-tanstack-switch"
            onSubmit={(event) => {
              event.preventDefault()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="twoFactor">
                {(field) => {
                  const isInvalid = () =>
                    field().state.meta.isTouched && !field().state.meta.isValid
                  return (
                    <Field orientation="horizontal" data-invalid={isInvalid()}>
                      <FieldContent>
                        <FieldLabel for="form-tanstack-switch-twoFactor">
                          Multi-factor authentication
                        </FieldLabel>
                        <FieldDescription>
                          Enable multi-factor authentication to secure your
                          account.
                        </FieldDescription>
                        {isInvalid() && (
                          <FieldError errors={field().state.meta.errors} />
                        )}
                      </FieldContent>
                      <Switch
                        id="form-tanstack-switch-twoFactor"
                        name={field().name}
                        checked={field().state.value}
                        onCheckedChange={(details: { checked: boolean }) =>
                          field().handleChange(details.checked)
                        }
                        aria-invalid={isInvalid() ? "true" : "false"}
                      />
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
            <Button type="submit" form="form-tanstack-switch">
              Save
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  )
}
