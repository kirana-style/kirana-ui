/** The menu around a submenu's `content`: the `role="menu"` holding the row that opens it. */
function menuAround(content: HTMLElement) {
  return content.ownerDocument
    .querySelector(`[aria-controls="${CSS.escape(content.id)}"]`)
    ?.closest<HTMLElement>('[role="menu"]')
}

/**
 * Makes a submenu's `content` take the focus as it opens and give it back as it closes, in the
 * same task; returns the release. Ark UI's menu (Zag's menu machine) moves the focus on the next
 * animation frame: into a submenu's content after it opens, and back to the menu around it after
 * it closes (ArrowLeft). Until then the keys go to the menu that no longer shows them, and an
 * engine that runs that frame late leaves the focus behind. So the content takes the focus as Ark
 * shows it, when its `hidden` goes; and when it closes with the focus inside, the menu around it
 * takes the focus back at once if it is still open, its row for this submenu still highlighted.
 * `open` reads whether the submenu is open.
 */
export function followSubmenuFocus(
  content: HTMLElement,
  open: () => boolean
): () => void {
  const observer = new MutationObserver(() => {
    const inside = content.contains(content.ownerDocument.activeElement)
    if (!content.hidden && open() && !inside)
      content.focus({ preventScroll: true })
    else if (!open() && inside) {
      const around = menuAround(content)
      if (around?.dataset.state === "open")
        around.focus({ preventScroll: true })
    }
  })
  observer.observe(content, {
    attributes: true,
    attributeFilter: ["hidden", "data-state"],
  })
  return () => observer.disconnect()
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
