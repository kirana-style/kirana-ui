/**
 * The browser tests' page-side helpers, shared by every preview app's tests: what went wrong while
 * an item was on the page, and pressing every trigger it has. Runs in the browser.
 */

/**
 * Collects, until `stop()`, every error the page raises (a thrown render or effect, a rejected
 * promise) and every form submission: no trigger may submit the form it sits in (a `<button>`
 * defaults to `type="submit"`), and an example's own form never submits in a test. `stop()` also
 * puts the page back as it found it: what an item wrote on `<html>` and `<body>` (a direction, a
 * scroll lock) and what it left in `<body>` (a portal) would lay out the next test's item otherwise.
 */
export function watchPage() {
  const restore = snapshot()
  const errors = []
  const onError = (event) => {
    // "ResizeObserver loop completed with undelivered notifications": a size report the browser
    // put off to the next frame, which every engine reports as an error event, not the page
    // failing. These pages raise it through what they are built on. ui-sdk's scroll area, mounted
    // during an animation frame, first measures its overflow in its viewport's observer, and so
    // shows its scrollbar, which another of its observers watches, inside that report. TanStack
    // Virtual, holding a list at its end, writes the list's new height inside its rows' report,
    // which resizes the message scroller's content around the list. And WebKit lays out a
    // message scroller's `content-visibility: auto` items afresh when the scroller's observer
    // reads the content, so the size it has just reported changes.
    if (/ResizeObserver loop/.test(event.message)) return
    errors.push(String(event.error ?? event.message))
  }
  const onRejection = (event) => errors.push(String(event.reason))
  const onSubmit = (event) => {
    event.preventDefault()
    errors.push(`a form was submitted by ${describe(event.submitter)}`)
  }
  window.addEventListener("error", onError)
  window.addEventListener("unhandledrejection", onRejection)
  document.addEventListener("submit", onSubmit, true)
  return {
    errors,
    stop() {
      window.removeEventListener("error", onError)
      window.removeEventListener("unhandledrejection", onRejection)
      document.removeEventListener("submit", onSubmit, true)
      restore()
    },
  }
}

/**
 * The attributes of `<html>` and `<body>`, and the children of `<head>` and `<body>`, now; calling
 * it restores them.
 */
function snapshot() {
  const elements = [document.documentElement, document.body]
  const attributes = elements.map((element) =>
    [...element.attributes].map((attribute) => [
      attribute.name,
      attribute.value,
    ])
  )
  const children = new Set([
    ...document.head.children,
    ...document.body.children,
  ])
  return () => {
    elements.forEach((element, index) => {
      for (const name of element.getAttributeNames())
        element.removeAttribute(name)
      for (const [name, value] of attributes[index])
        element.setAttribute(name, value)
    })
    for (const child of [
      ...document.head.children,
      ...document.body.children,
    ]) {
      if (!children.has(child)) child.remove()
    }
  }
}

/** An element as a failure names it: its slot and text. */
export function describe(element) {
  if (!element) return "(nothing)"
  const slot = element.getAttribute("data-slot")
  const text = (element.getAttribute("aria-label") ?? element.textContent ?? "")
    .trim()
    .slice(0, 40)
  return `<${element.localName}${slot ? ` data-slot="${slot}"` : ""}> "${text}"`
}

/**
 * The triggers a reader can press: popups (`aria-haspopup`), disclosures (`aria-expanded`) and
 * every part named a trigger; enabled, with a box, visible (a control revealed on hover, at opacity
 * 0 until then, is not pressed blind), and never a link, which would leave the page.
 */
export function triggers(container) {
  const found = container.querySelectorAll(
    '[aria-haspopup], [aria-expanded], [data-slot$="-trigger"]'
  )
  return [...new Set(found)].filter(pressable)
}

/** What `uncovered` answers for a trigger that can no longer be pressed. */
const HIDDEN = "hidden"

/** Whether a reader can press `element` now. */
function pressable(element) {
  const box = element.getBoundingClientRect()
  return (
    element.isConnected &&
    !element.closest("a[href]") &&
    // In a section that is closing: inert at once, while its height still animates (Firefox on
    // CI paints it slowly), so the trigger has a box but nothing can press it.
    !element.closest("[inert]") &&
    !element.matches(":disabled, [aria-disabled='true'], [data-disabled]") &&
    box.width > 0 &&
    box.height > 0 &&
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  )
}

/**
 * Presses each of `container`'s triggers with a real click, lets the page settle, and closes
 * whatever opened with Escape; `check(label)` runs after each press. The trigger is marked with a
 * test id of its own, so the click lands on it and not on the first element sharing its
 * accessible name, which Vitest's own locator for an element would press.
 */
export async function pressTriggers(
  container,
  { page, userEvent, settle, check }
) {
  for (const [index, trigger] of triggers(container).entries()) {
    // An earlier press can have hidden it (a section collapsed): pressed only if it still can be.
    if (!pressable(trigger)) continue
    const label = `pressing trigger ${index}, ${describe(trigger)}`
    trigger.dataset.testid = `trigger-${index}`
    const covered = await uncovered(trigger)
    // Hidden meanwhile: the section it sits in finished collapsing.
    if (covered === HIDDEN) continue
    if (covered) throw new Error(`${label} is covered: ${covered}`)
    // The bounds are generous: they catch a trigger that never becomes pressable, not a slow
    // engine. CI's Firefox, with four Vue bases in one worker, took 2.3s to move the pointer.
    await page.getByTestId(`trigger-${index}`).click({ timeout: 10000 })
    await settle()
    check(label)
    await userEvent.keyboard("{Escape}")
    // The pointer off to a corner of the page, so a popup that opens on hover (a hover card)
    // closes too, and until nothing is open outside the item: an open popup would cover the next
    // trigger.
    // Forced: an open drawer's overlay may cover the corner, and the pointer only needs to move.
    await page.getByTestId(away()).hover({ force: true, timeout: 10000 })
    // And focus off the trigger: a popup that opens on focus after a delay (a hover card) would
    // otherwise open once Escape and the wait below are past, and cover the next trigger for
    // good. Seen in WebKit under load, on Reka UI's hover card.
    if (document.activeElement instanceof HTMLElement)
      document.activeElement.blur()
    await closed(container)
    await settle()
  }
}

/** A spot in the page's corner, over everything, for the pointer to rest on: its test id. */
function away() {
  if (!document.querySelector("[data-testid='pointer-away']")) {
    const spot = document.createElement("div")
    spot.dataset.testid = "pointer-away"
    spot.style.cssText =
      "position: fixed; right: 0; bottom: 0; width: 4px; height: 4px; z-index: 2147483647"
    document.body.append(spot)
  }
  return "pointer-away"
}

/**
 * Until `trigger` holds still (a section an earlier press opened can still be growing) and is what
 * a press at its centre reaches (a closing overlay can hold the page's pointer events for its
 * exit), scrolled into view; at most a second. What still covers it then, `HIDDEN` once it can no
 * longer be pressed, or nothing.
 */
async function uncovered(trigger) {
  let hit
  let last = ""
  for (let tries = 0; tries < 20; tries++) {
    trigger.scrollIntoView({ block: "center", inline: "center" })
    await frames()
    if (!pressable(trigger)) return HIDDEN
    const box = trigger.getBoundingClientRect()
    const where = `${box.x},${box.y},${box.width},${box.height}`
    const still = where === last
    last = where
    hit = document.elementFromPoint(
      box.x + box.width / 2,
      box.y + box.height / 2
    )
    if (still && (!hit || trigger.contains(hit))) return undefined
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  if (!hit || trigger.contains(hit)) return undefined
  const locked = [document.documentElement, document.body]
    .map(
      (element) =>
        `${element.localName} pointer-events: ${getComputedStyle(element).pointerEvents}`
    )
    .join(", ")
  const at = (element) => {
    const box = element.getBoundingClientRect()
    return `${Math.round(box.x)},${Math.round(box.y)} ${Math.round(box.width)}x${Math.round(box.height)}`
  }
  return `${describe(hit)} at ${at(hit)} is on top of it at ${at(trigger)}, scrolled ${Math.round(scrollX)},${Math.round(scrollY)} (${locked}; its own pointer-events: ${getComputedStyle(trigger).pointerEvents})`
}

/** Until no popup is open outside `container` (at most a second). */
async function closed(container) {
  const open = () =>
    [...document.querySelectorAll("[data-open], [data-state='open']")].some(
      (element) => !container.contains(element)
    )
  for (let tries = 0; tries < 20 && open(); tries++) {
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
}

/**
 * Opens the context menu of the `context-menu-submenu` item, and its submenu by the pointer, then
 * moves the pointer to a row of the submenu. Answers how the submenu's own row, the submenu's
 * highlighted row and another row of the menu are drawn then: `open`, `highlighted`, `plain`.
 */
export async function openSubmenuRow(container, { userEvent, poll }) {
  const slot = (name) => `[data-slot="context-menu-${name}"]`
  const find = (selector) => document.querySelector(selector)
  const drawn = (element) => {
    const { backgroundColor, color } = getComputedStyle(element)
    return `${backgroundColor} ${color}`
  }
  // React Aria's demo has no part for its region: the innermost element with its words.
  const region = [...container.querySelectorAll("*")]
    .filter((element) => /right click here/i.test(element.textContent ?? ""))
    .pop()
  await userEvent.click(region, { button: "right" })
  await poll(() => find(slot("sub-trigger")) !== null)
  const row = find(slot("sub-trigger"))
  const other = () =>
    [...document.querySelectorAll(slot("item"))].find(
      (element) => !element.closest(slot("sub-content"))
    )
  await userEvent.hover(row)
  const inner = `${slot("sub-content")} ${slot("item")}`
  await poll(() => (find(inner)?.getClientRects().length ?? 0) > 0)
  await userEvent.hover(find(inner))
  await poll(() => drawn(find(inner)) !== drawn(other()))
  return () => ({
    open: drawn(row),
    highlighted: drawn(find(inner)),
    plain: drawn(other()),
  })
}

/** Two animation frames: what a press or a mount needs to show its result. */
export function frames() {
  return new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  )
}

/**
 * The headings of the first month in `container`'s calendar, the week number's left out: each
 * one's text, and its column's width in whole pixels.
 */
export function weekdayHeadings(container) {
  const head = container.querySelector('[data-slot="calendar"] thead')
  return [...(head?.querySelectorAll("th") ?? [])]
    .filter((cell) => cell.getAttribute("aria-label") !== "Week Number")
    .map((cell) => ({
      text: cell.textContent.trim(),
      width: Math.round(cell.getBoundingClientRect().width),
    }))
}

/**
 * Presses `container`'s first label with a real click, and lets the page settle: whether the
 * control it names (the first checkbox, switch or radio) was checked before, and is after.
 */
export async function pressLabel(container, { page, settle }) {
  // The registry's label, not one a library wraps its own control in.
  const label = container.querySelector(
    "label[data-slot=label], label[data-slot=field-label]"
  )
  // A part with the role, or the native input of a library that draws its own box around one.
  const control = container.querySelector(
    "[role=checkbox], [role=switch], [role=radio], input[type=checkbox], input[type=radio]"
  )
  const checked = () =>
    (control.getAttribute("aria-checked") ?? String(control.checked)) === "true"
  label.dataset.testid = "label"
  const before = checked()
  await page.getByTestId("label").click({ timeout: 10000 })
  await settle()
  return { before, after: checked(), control: describe(control) }
}

/**
 * A Sonner toast shown while a modal dialog is open, and its button pressed: `demo` holds the
 * button that calls `toast()` with an action, `dialog` the one that opens the dialog. Returns what
 * the pointer finds over the toast's button (`button` when nothing covers it), and whether the
 * dialog is still open once the press has closed the toast. Closes the dialog after.
 */
export async function pressToastOverDialog({ demo, dialog, click, until }) {
  const open = () => document.querySelector('[role="dialog"]') !== null
  const action = () =>
    document.querySelector("[data-sonner-toast] button[data-button]")
  await click(dialog.querySelector("button"))
  await until(open)
  // The page behind the dialog takes no pointer, so its button is called, not pressed.
  demo.querySelector("button").click()
  // What the pointer finds in the middle of the toast's button.
  const under = () => {
    const box = action()?.getBoundingClientRect()
    if (!box) return null
    return document.elementFromPoint(
      box.x + box.width / 2,
      box.y + box.height / 2
    )
  }
  const reachable = () => Boolean(under()?.closest("button[data-button]"))
  await until(() => Boolean(action()))
  // Sonner slides a toast in from outside the page; one still out of reach after that is covered.
  await until(reachable).catch(() => {})
  const over = under()
  const reached = reachable() ? "button" : describe(over)
  if (reached === "button") {
    await click(over)
    await until(() => !action())
  }
  const dialogOpen = open()
  if (dialogOpen) {
    await click(document.querySelector('[role="dialog"] button'))
    await until(() => !open())
  }
  return { reached, dialogOpen }
}
