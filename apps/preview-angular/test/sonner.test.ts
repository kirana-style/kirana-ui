/**
 * Sonner's toaster on every base: a toast draws shadcn/ui's icon for its type (16px, where
 * `ngx-sonner`'s own are 20px), the toaster sits 24px from the viewport's edge as Sonner 2's does,
 * and the values a form demo submits reach its description component through the toast's
 * `inputs`.
 */
import { afterEach, describe, expect, it } from "vite-plus/test"
import { toast } from "ngx-sonner"

import { SubmittedValues as KiranaValues } from "@workspace/registry/bases/angular-kirana/components/submitted-values"
import { SubmittedValues as NgValues } from "@workspace/registry/bases/angular-ng/components/submitted-values"
import { SubmittedValues as UisdkValues } from "@workspace/registry/bases/angular-uisdk/components/submitted-values"

import { KiranaToasters, NgToasters, UisdkToasters } from "../src/toasters"
import { mountComponent } from "./page"

const BASES = {
  ng: [NgToasters, NgValues],
  uisdk: [UisdkToasters, UisdkValues],
  kirana: [KiranaToasters, KiranaValues],
} as const

const toasts = () => document.querySelectorAll("[data-sonner-toast]")

afterEach(async () => {
  toast.dismiss()
  await expect.poll(() => toasts().length).toBe(0)
})

describe.each(Object.keys(BASES) as (keyof typeof BASES)[])("%s", (base) => {
  const [Toasters, SubmittedValues] = BASES[base]

  it("draws shadcn/ui's icon, 24px from the edge", async () => {
    const { errors } = await mountComponent(Toasters)
    toast.success("Event has been created")
    await expect.poll(() => toasts().length).toBe(1)
    const icon = toasts()[0]!.querySelector<SVGElement>("[data-icon] svg")
    expect(icon).not.toBeNull()
    await expect.poll(() => getComputedStyle(icon!).width).toBe("16px")
    const list = document.querySelector<HTMLElement>("[data-sonner-toaster]")!
    expect(list.style.getPropertyValue("--offset-top")).toBe("24px")
    expect(errors).toEqual([])
  })

  it("shows the values a form submitted", async () => {
    const { errors } = await mountComponent(Toasters)
    toast("You submitted the following values:", {
      description: SubmittedValues,
      inputs: { value: { username: "shadcn" } },
    })
    await expect
      .poll(
        () =>
          document.querySelector("[data-sonner-toast] [data-description] code")
            ?.textContent
      )
      .toBe(JSON.stringify({ username: "shadcn" }, null, 2))
    expect(errors).toEqual([])
  })
})
