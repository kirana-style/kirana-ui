/** The row that opens a submenu's `content`, in the menu around it. */
function rowOf(content: HTMLElement) {
  return content.ownerDocument.querySelector<HTMLElement>(
    `[aria-controls="${CSS.escape(content.id)}"]`
  )
}

/** The menu around a submenu's `content`: the `role="menu"` holding the row that opens it. */
function menuAround(content: HTMLElement) {
  return rowOf(content)?.closest<HTMLElement>('[role="menu"]')
}

/** Whether a row of the menu `content` is highlighted; a submenu's rows are not inside it. */
function highlightedIn(content: HTMLElement) {
  return content.querySelector("[data-highlighted]") !== null
}

/** The context key a submenu's root hands down what its content shares with it. */
export const SUBMENU_CONTENT = Symbol("submenu-content")

/** What a submenu's content shares with its root: its element, which the content sets. */
export type SubmenuContent = { element: HTMLElement | null }

/**
 * The `initialFocusEl` of a submenu's root: it keeps the focus where it is while no row of the
 * content is highlighted. Ark UI's menu (Zag's menu machine) moves the focus into a submenu on the
 * frame after it opens, however it opened; Base UI's moves it there only from the keyboard. Opened
 * by the pointer resting on its row, a submenu has no row highlighted, and the focus stays in the
 * menu around it, that row highlighted, so the arrow keys still move along that menu. Opened from
 * the keyboard, its first row is highlighted by then, and Ark's own choice stands.
 */
export function submenuInitialFocus(submenu: SubmenuContent) {
  return (): false | null =>
    submenu.element && !highlightedIn(submenu.element) ? false : null
}

/**
 * Makes a submenu's `content` take the focus as a row of it is highlighted, and give it back as it
 * closes, in the same task; returns the release. A submenu opened from the keyboard has its first
 * row highlighted, and one opened by the pointer the row the pointer moves onto; until then the
 * focus stays in the menu around it (`submenuInitialFocus`). Ark UI's menu (Zag's menu machine)
 * moves the focus on the next animation frame: into a submenu's content after it opens, and back
 * to the menu around it after it closes (ArrowLeft). Until then the keys go to the menu that no
 * longer shows them, and an engine that runs that frame late leaves the focus behind. So the
 * content takes the focus as Ark shows it with a row highlighted, unless a submenu of its own is
 * open; and when it closes with the focus inside, the menu around it takes the focus back at once
 * if it is still open, its row for this submenu still highlighted. `open` reads whether the
 * submenu is open.
 */
export function followSubmenuFocus(
  content: HTMLElement,
  open: () => boolean
): () => void {
  const observer = new MutationObserver(() => {
    const inside = content.contains(content.ownerDocument.activeElement)
    if (open() && !inside) {
      if (
        !content.hidden &&
        highlightedIn(content) &&
        !content.querySelector('[aria-haspopup="menu"][aria-expanded="true"]')
      )
        content.focus({ preventScroll: true })
    } else if (!open() && inside) {
      const around = menuAround(content)
      if (around?.dataset.state === "open")
        around.focus({ preventScroll: true })
    }
  })
  // Its own `hidden` and `data-state`, and its rows' highlight.
  observer.observe(content, {
    attributes: true,
    attributeFilter: ["hidden", "data-state", "data-highlighted"],
    subtree: true,
  })
  return () => observer.disconnect()
}

/**
 * Closes the submenu whose `content` this is when the menu around it, holding the focus,
 * highlights another row, as Base UI's does; returns the release. A submenu the pointer opened
 * leaves the focus in the menu around it, and the arrow keys there move off its row: Ark UI's
 * menu (Zag's menu machine) leaves the submenu open beside a row no longer highlighted. Its row is
 * found as it opens, since the menu around it may not be on the page before. `open` reads whether
 * the submenu is open, and `close` closes it.
 */
export function closeSubmenuOffItsRow(
  content: HTMLElement,
  open: () => boolean,
  close: () => void
): () => void {
  let row: HTMLElement | null = null
  const left = new MutationObserver(() => {
    if (!open() || !row || row.hasAttribute("data-highlighted")) return
    if (menuAround(content)?.contains(content.ownerDocument.activeElement))
      close()
  })
  const opened = new MutationObserver(() => {
    if (!open()) return
    const found = rowOf(content)
    if (found === row) return
    left.disconnect()
    row = found
    if (row)
      left.observe(row, {
        attributes: true,
        attributeFilter: ["data-highlighted"],
      })
  })
  opened.observe(content, {
    attributes: true,
    attributeFilter: ["hidden", "data-state"],
  })
  return () => {
    opened.disconnect()
    left.disconnect()
  }
}

/**
 * Makes Escape close the submenu whose `content` this is and no other menu, as Base UI's does;
 * returns the release. Ark UI's menu (Zag's menu machine) closes the whole menu when Escape is
 * pressed in a submenu, and has no option to close the submenu alone. Zag hears Escape on the
 * document, in the capture phase, so the window hears it first here and stops it there: the
 * innermost submenu open closes, whether the focus is in it or in a menu around it, and
 * `followSubmenuFocus` gives the focus to the menu around it, its row for this submenu still
 * highlighted. A key pressed outside these menus, in a dialog opened over them, is left to Zag.
 * `open` reads whether the submenu is open, and `close` closes it.
 */
export function closeSubmenuOnEscape(
  content: HTMLElement,
  open: () => boolean,
  close: () => void
): () => void {
  const view = content.ownerDocument.defaultView
  if (!view) return () => {}
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.isComposing || !open()) return
    // A submenu open inside this one is the one to close.
    if (content.querySelector('[aria-haspopup="menu"][aria-expanded="true"]'))
      return
    const target = event.target instanceof Node ? event.target : null
    let menu: HTMLElement | null | undefined = content
    while (menu && !menu.contains(target)) menu = menuAround(menu)
    if (!menu) return
    event.preventDefault()
    event.stopImmediatePropagation()
    close()
  }
  view.addEventListener("keydown", onKeyDown, { capture: true })
  return () => view.removeEventListener("keydown", onKeyDown, { capture: true })
}
