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
      const around = content.ownerDocument
        .querySelector(`[aria-controls="${CSS.escape(content.id)}"]`)
        ?.closest<HTMLElement>('[role="menu"]')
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
