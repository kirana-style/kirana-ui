/**
 * The agent bridge's demo, which the home page and the bridge's docs page show: each thing it can
 * be asked for, through the bridge, and what is left once the agent's changes are taken back.
 */
import { expect, it } from "vite-plus/test"
import { page, userEvent } from "vite-plus/test/browser"

import { mountItem } from "./page"

const button = (name: string | RegExp) => page.getByRole("button", { name })
const name = () => page.getByRole("textbox", { name: "Project name" })
const days = () => page.getByRole("slider")
const production = () => page.getByRole("radio", { name: "Production" })

/** The demo, with what it says it did and the end of its work. */
async function mountBridge() {
  const { container, errors } = await mountItem("kirana", "agent-bridge-demo")
  const demo = container.querySelector<HTMLElement>("[data-agent-bridge-demo]")!
  return {
    container,
    demo,
    errors,
    said: () =>
      container.querySelector('[data-slot="trace"]')?.textContent ?? "",
    idle: () =>
      expect.poll(() => "busy" in demo.dataset, { timeout: 8000 }).toBe(false),
    ask: (word: string) =>
      userEvent.click(page.getByRole("button", { name: word, exact: true })),
  }
}

it("reads, acts, suggests and asks, and its changes are taken back alone", async () => {
  const { container, errors, said, idle, ask } = await mountBridge()

  // What it reads: the token is there, and what it holds is not.
  await ask("Read")
  await idle()
  expect(container.textContent).toContain("[redacted]")
  expect(container.textContent).not.toContain("kui_live")

  // The page refuses the second step, and the third still runs.
  await ask("Act")
  await expect.element(button("Stop")).toBeVisible()
  await idle()
  await expect.element(name()).toHaveValue("Atlas")
  expect(said()).toContain("The page refused it")
  await expect.element(page.getByRole("switch")).toBeChecked()
  await expect.element(production()).toBeChecked()
  expect(container.textContent).toContain("Set by the agent")

  // A suggestion waits for a person, and is in the control meanwhile.
  await ask("Suggest")
  await expect.element(page.getByText("Only suggested")).toBeVisible()
  await expect.element(days()).toHaveValue(90)
  await userEvent.click(button("Keep it"))
  await expect.element(days()).toHaveValue(90)

  await ask("Ask")
  await userEvent.click(button("Decline"))
  await idle()
  expect(said()).toContain("Declined")
  expect(container.textContent).not.toContain("Deleted")

  // Changed as the question's dialog closes, and still the person's.
  await userEvent.fill(name(), "Orion")

  // What the person changed stays as they left it.
  await ask("Undo")
  await idle()
  await expect.element(days()).toHaveValue(30)
  await expect.element(production()).not.toBeChecked()
  await expect.element(name()).toHaveValue("Orion")
  expect(container.textContent).not.toContain("Set by the agent")
  expect(errors).toEqual([])
})

it("stops where it is", async () => {
  const { container, idle, ask } = await mountBridge()
  await ask("Act")
  await userEvent.click(button("Stop"))
  await idle()
  await expect.element(page.getByText("Stopped").first()).toBeVisible()
  await expect.element(name()).toHaveValue("Apollo")
  expect(container.textContent).not.toContain("Set by the agent")
})

it("ends what it is doing when it is asked for something else", async () => {
  const { said, idle, ask } = await mountBridge()
  // A suggestion nobody answered is taken back, and a question nobody answered is a no.
  await ask("Suggest")
  await expect.element(button("Keep it")).toBeVisible()
  await ask("Act")
  await ask("Suggest")
  await idle()
  await expect.element(days()).toHaveValue(90)
  expect(said()).toBe("Show 90 in Days of logsNot kept yet")
  await ask("Undo")
  await idle()
  await expect.element(days()).toHaveValue(30)
})

it("reads and acts with no focus of its own, so the home page can play them", async () => {
  const { demo, idle } = await mountBridge()
  const outside = document.body.appendChild(document.createElement("input"))
  outside.focus()
  for (const scene of ["read", "act"]) {
    demo.querySelector<HTMLElement>(`[data-scene="${scene}"]`)!.click()
    await expect.poll(() => "busy" in demo.dataset).toBe(true)
    await idle()
    expect(document.activeElement).toBe(outside)
  }
  outside.remove()
  await expect.element(name()).toHaveValue("Atlas")
})
