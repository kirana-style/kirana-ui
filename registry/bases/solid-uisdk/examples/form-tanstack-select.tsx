import { For } from "solid-js"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
import { css, props as styleProps } from "@kirana-style/core"
import { breakpoint, containerSize, space } from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"

export default function FormTanstackSelect() {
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
      maxWidth: { [breakpoint.sm]: containerSize.lg },
    }),
    selectTrigger: css({
      minWidth: { "*": null, base: "120px" },
    }),
  }

  const spokenLanguages = [
    { label: "English", value: "en" },
    { label: "Spanish", value: "es" },
    { label: "French", value: "fr" },
    { label: "German", value: "de" },
    { label: "Italian", value: "it" },
    { label: "Chinese", value: "zh" },
    { label: "Japanese", value: "ja" },
  ] as const

  /** What the trigger shows for each value: Base UI's select reads it from `items`. */
  const languageItems = [{ label: "Auto", value: "auto" }, ...spokenLanguages]

  const formSchema = z.object({
    language: z
      .string()
      .min(1, "Please select your spoken language.")
      .refine((val) => val !== "auto", {
        message:
          "Auto-detection is not allowed. Please select a specific language.",
      }),
  })

  const form = createForm(() => ({
    defaultValues: {
      language: "",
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
          <CardTitle>Language Preferences</CardTitle>
          <CardDescription>
            Select your preferred spoken language.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id="form-tanstack-select"
            onSubmit={(event) => {
              event.preventDefault()
              void form.handleSubmit()
            }}
          >
            <FieldGroup>
              <form.Field name="language">
                {(field) => {
                  const isInvalid = () =>
                    field().state.meta.isTouched && !field().state.meta.isValid
                  return (
                    <Field orientation="responsive" data-invalid={isInvalid()}>
                      <FieldContent>
                        <FieldLabel for="form-tanstack-select-language">
                          Spoken Language
                        </FieldLabel>
                        <FieldDescription>
                          For best results, select the language you speak.
                        </FieldDescription>
                        {isInvalid() && (
                          <FieldError errors={field().state.meta.errors} />
                        )}
                      </FieldContent>
                      <Select
                        items={languageItems}
                        name={field().name}
                        value={field().state.value}
                        onValueChange={({ value }) =>
                          field().handleChange(value ?? "")
                        }
                      >
                        <SelectTrigger
                          id="form-tanstack-select-language"
                          aria-invalid={isInvalid() ? "true" : "false"}
                          sx={styles.selectTrigger}
                        >
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="auto">Auto</SelectItem>
                          <SelectSeparator />
                          <For each={spokenLanguages}>
                            {(language) => (
                              <SelectItem value={language.value}>
                                {language.label}
                              </SelectItem>
                            )}
                          </For>
                        </SelectContent>
                      </Select>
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
            <Button type="submit" form="form-tanstack-select">
              Save
            </Button>
          </Field>
        </CardFooter>
      </Card>
    </div>
  )
}
