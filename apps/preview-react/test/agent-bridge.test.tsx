/**
 * The agent bridge's demo, which the home page and the bridge's docs page show: each thing it can
 * be asked for, through the bridge, and what is left once the agent's changes are taken back.
 */
import { expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

const button = (name: string | RegExp) => page.getByRole("button", { name })
const name = () => page.getByRole("textbox", { name: "Project name" })

it("acts, suggests, goes on past a refusal and asks, and its changes are taken back alone", async () => {
  const { container, errors } = await mountItem("kirana", "agent-bridge-demo")
  const said = () =>
    container.querySelector('[data-slot="trace"]')?.textContent ?? ""
  const idle = () => expect.element(page.getByText("Idle")).toBeVisible()

  // What it reads: the token is there, and what it holds is not.
  expect(container.textContent).toContain("[redacted]")
  expect(container.textContent).not.toContain("kui_live")

  await userEvent.click(button(/Call it Atlas/))
  await expect.element(button("Stop")).toBeVisible()
  await idle()
  await expect.element(name()).toHaveValue("Atlas")
  expect(container.textContent).toContain("Singapore")

  // A suggestion waits for a person, and is in the control meanwhile.
  await userEvent.click(button(/Suggest how long/))
  await userEvent.click(button("Keep it"))
  await expect.element(page.getByRole("slider")).toHaveValue(90)

  // The form refuses the first step, and the second still runs.
  await userEvent.click(button(/Turn alerts off/))
  await idle()
  expect(said()).toContain("The page refused it")
  await expect.element(page.getByRole("switch")).toBeChecked()
  await expect.element(page.getByRole("slider")).toHaveValue(14)

  // What a person changed since stays as they left it.
  await userEvent.fill(name(), "Orion")
  await userEvent.click(button("Take back what it did"))
  await expect.element(page.getByRole("slider")).toHaveValue(30)
  await expect.element(name()).toHaveValue("Orion")

  await userEvent.click(button(/Delete the project/))
  await userEvent.click(button("No"))
  await idle()
  expect(said()).toContain("Declined")
  expect(errors).toEqual([])
})

it("stops where it is", async () => {
  const { container } = await mountItem("kirana", "agent-bridge-demo")
  await userEvent.click(button(/Call it Atlas/))
  await userEvent.click(button("Stop"))
  await expect.element(page.getByText("Idle")).toBeVisible()
  await expect.element(page.getByText("Stopped")).toBeVisible()
  await expect.element(name()).toHaveValue("Apollo")
  expect(container.textContent).toContain("Frankfurt")
})
