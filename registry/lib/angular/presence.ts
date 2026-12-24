/**
 * A panel in the page only while it is open, as Base UI mounts its collapsible, accordion and tab
 * panels: Angular's part for one (Collapsible's, Accordion's, Tabs') cannot remove its own element, so
 * it takes it out of the page while closed and puts it back before a marker it leaves in its place.
 *
 * Its motion is Base UI's: opening, the panel takes `data-starting-style` for its first frame and the
 * height variable a style reads (`--accordion-panel-height`) its content's height; closing, it takes
 * `data-ending-style` and stays until its animations and transitions have run. A panel open when the
 * page is drawn does not animate (`animation-name: none`, as Base UI writes it). With `keepMounted`,
 * a closed panel stays in the page, `hidden`, as Base UI keeps a panel whose `keepMounted` is set.
 */
import {
  DestroyRef,
  ElementRef,
  effect,
  inject,
  untracked,
} from "@angular/core"

/**
 * When the exit motion of `elements` and what they hold has run: the animations and transitions
 * that end, on the page's clock. A scroll-driven one (a scroll fade's) and an endless one (a
 * spinner's) never finish, so they are not waited for.
 */
export function exitFinished(...elements: Element[]) {
  return Promise.all(
    elements
      .flatMap((element) => element.getAnimations({ subtree: true }))
      .filter(
        (animation) =>
          animation.timeline === document.timeline &&
          animation.effect?.getComputedTiming().endTime !== Infinity
      )
      .map((animation) => animation.finished.catch(() => undefined))
  )
}

export function presence(
  open: () => boolean,
  options: {
    heightVar?: string | undefined
    widthVar?: string | undefined
    keepMounted?: (() => boolean) | undefined
  } = {}
) {
  const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  const marker = document.createComment("closed")
  let first = true
  let closing = 0
  const size = (value: (axis: "height" | "width") => string) => {
    if (options.heightVar)
      element.style.setProperty(options.heightVar, value("height"))
    if (options.widthVar)
      element.style.setProperty(options.widthVar, value("width"))
  }
  // Styles computed now, not at the next frame: a page in the background, or a headless browser,
  // may not draw one for a while.
  const flush = () => void getComputedStyle(element).getPropertyValue("height")
  const finished = () => exitFinished(element)
  // Out of the page, or only hidden when it is kept.
  const leave = () => {
    if (options.keepMounted?.()) element.hidden = true
    else element.remove()
  }

  effect(() => {
    const isOpen = open()
    untracked(() => {
      if (!marker.parentNode) element.before(marker)
      if (first) {
        first = false
        if (isOpen) {
          size(() => "auto")
          element.style.animationName = "none"
        } else leave()
        return
      }
      const run = ++closing
      if (isOpen) {
        element.style.removeProperty("animation-name")
        element.removeAttribute("data-ending-style")
        if (!element.parentNode) marker.after(element)
        element.hidden = false
        element.setAttribute("data-starting-style", "")
        size(
          (axis) =>
            `${axis === "height" ? element.scrollHeight : element.scrollWidth}px`
        )
        // The first frame's styles computed, then let go, so a transition runs from them.
        flush()
        element.removeAttribute("data-starting-style")
        void finished().then(() => {
          if (run === closing) size(() => "auto")
        })
      } else {
        // Inside a part that is itself out of the page (a closed menu's content), nothing runs:
        // it simply leaves its parent.
        if (!element.isConnected) {
          leave()
          return
        }
        size(
          (axis) =>
            `${axis === "height" ? element.scrollHeight : element.scrollWidth}px`
        )
        element.style.removeProperty("animation-name")
        element.setAttribute("data-ending-style", "")
        // The closing styles computed, so their animations have started, then until they end.
        flush()
        void finished().then(() => {
          if (run !== closing) return
          element.removeAttribute("data-ending-style")
          leave()
        })
      }
    })
  })
  inject(DestroyRef).onDestroy(() => marker.remove())
}
