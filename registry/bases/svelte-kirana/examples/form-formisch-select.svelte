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
  import {
    Select,
    SelectContent,
    SelectItem,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
  } from "../ui/select"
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

  /** What the trigger shows for each value: the select reads it from `items`. */
  const languageItems = [{ label: "Auto", value: "auto" }, ...spokenLanguages]

  const FormSchema = v.object({
    language: v.pipe(
      v.string(),
      v.minLength(1, "Please select your spoken language."),
      v.check(
        (value) => value !== "auto",
        "Auto-detection is not allowed. Please select a specific language."
      )
    ),
  })

  const form = createForm({
    schema: FormSchema,
    initialInput: {
      language: "",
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
      <CardTitle>Language Preferences</CardTitle>
      <CardDescription>Select your preferred spoken language.</CardDescription>
    </CardHeader>
    <CardContent>
      <Form of={form} id="form-formisch-select" onsubmit={handleSubmit}>
        <FieldGroup>
          <FormischField of={form} path={["language"]}>
            {#snippet children(field)}
              <Field
                orientation="responsive"
                data-invalid={field.errors !== null}
              >
                <FieldContent>
                  <FieldLabel for="form-formisch-select-language">
                    Spoken Language
                  </FieldLabel>
                  <FieldDescription>
                    For best results, select the language you speak.
                  </FieldDescription>
                  {#if field.errors}
                    <FieldError errors={messages(field.errors)} />
                  {/if}
                </FieldContent>
                <Select
                  items={languageItems}
                  bind:value={
                    () => field.input ?? "",
                    (value) =>
                      field.onInput(typeof value === "string" ? value : "")
                  }
                >
                  <SelectTrigger
                    id="form-formisch-select-language"
                    aria-invalid={field.errors !== null}
                    sx={styles.selectTrigger}
                  >
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto</SelectItem>
                    <SelectSeparator />
                    {#each spokenLanguages as language (language.value)}
                      <SelectItem value={language.value}>
                        {language.label}
                      </SelectItem>
                    {/each}
                  </SelectContent>
                </Select>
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
        <Button type="submit" form="form-formisch-select">Save</Button>
      </Field>
    </CardFooter>
  </Card>
</div>
