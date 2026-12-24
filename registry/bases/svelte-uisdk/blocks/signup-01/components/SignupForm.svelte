<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import { Button } from "../../../ui/button"
  import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "../../../ui/card"
  import {
    Field,
    FieldDescription,
    FieldGroup,
    FieldLabel,
  } from "../../../ui/field"
  import { Input } from "../../../ui/input"
  import { css } from "@kirana-style/core"
  import { space } from "../../../../../core/scales"

  let {
    class: className,
    ...rest
  }: {
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const styles = {
    fieldDescription: css({
      paddingInline: { "*": null, base: space[6] },
      textAlign: { "*": null, base: "center" },
    }),
  }
</script>

<Card {...rest} sx={className as Sx}>
  <CardHeader>
    <CardTitle>
      Create an account
    </CardTitle>
    <CardDescription>
      Enter your information below to create your account
    </CardDescription>
  </CardHeader>
  <CardContent>
    <form>
      <FieldGroup>
        <Field>
          <FieldLabel for="name">
            Full Name
          </FieldLabel>
          <Input id="name" type="text" placeholder="John Doe" required />
        </Field>
        <Field>
          <FieldLabel for="email">
            Email
          </FieldLabel>
          <Input id="email" type="email" placeholder="m@example.com" required />
          <FieldDescription>
            We'll use this to contact you. We will not share your email with anyone else.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="password">
            Password
          </FieldLabel>
          <Input id="password" type="password" required />
          <FieldDescription>
            Must be at least 8 characters long.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel for="confirm-password">
            Confirm Password
          </FieldLabel>
          <Input id="confirm-password" type="password" required />
          <FieldDescription>
            Please confirm your password.
          </FieldDescription>
        </Field>
        <FieldGroup>
          <Field>
            <Button type="submit">
              Create Account
            </Button>
            <Button variant="outline" type="button">
              Sign up with Google
            </Button>
            <FieldDescription sx={styles.fieldDescription}>
              Already have an account?
              <a href="#">
                Sign in
              </a>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </FieldGroup>
    </form>
  </CardContent>
</Card>
