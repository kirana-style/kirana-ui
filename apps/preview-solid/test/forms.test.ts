/**
 * The Forms guides' demos on TanStack Form and Formisch, on every base: each mounts without an
 * error, no trigger inside it submits its form, and pressing its Submit with the form as it opens
 * shows the schema's messages, the form's own handler taking the submission. The page's watcher
 * records that press as a submission, which is the one it may record here.
 */
import { describe, expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { pressTriggers } from "@workspace/vite-config/browser-page"

import { BASES, mountItem, settle } from "./page"

/** What the page's watcher records for a press of the form's own Submit. */
const SUBMITTED = /^a form was submitted by /

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  const forms = Object.keys(BASES[base]).filter((item) =>
    /^form-(tanstack|formisch)-/.test(item)
  )
  it.each(forms)("%s shows the schema's messages on Submit", async (item) => {
    const { container, errors } = await mountItem(base, item)
    expect(errors, "on mount").toEqual([])
    await pressTriggers(container, {
      page,
      userEvent,
      settle,
      check: (label) => expect(errors, label).toEqual([]),
    })
    const submit = container.querySelector<HTMLButtonElement>(
      'button[type="submit"]'
    )
    expect(submit, "a Submit button").not.toBeNull()
    submit!.dataset.testid = "form-submit"
    await page.getByTestId("form-submit").click()
    await settle()
    await expect
      .poll(
        () => container.querySelectorAll('[data-slot="field-error"]').length
      )
      .toBeGreaterThan(0)
    expect(errors.filter((error) => !SUBMITTED.test(error))).toEqual([])
  })
})
