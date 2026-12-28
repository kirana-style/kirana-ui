/** Every error and form submission on the page until `stop()`, which also restores the page. */
export function watchPage(): { errors: string[]; stop: () => void }

/** An element as a failure names it: its slot and text. */
export function describe(element: Element | null | undefined): string

/** The triggers a reader can press in `container`. */
export function triggers(container: ParentNode): HTMLElement[]

/** Presses each trigger, settles, runs `check`, closes with Escape. */
export function pressTriggers(
  container: ParentNode,
  options: {
    page: {
      getByTestId: (id: string) => {
        click: (options?: { timeout?: number }) => Promise<unknown>
        hover: (options?: {
          force?: boolean
          timeout?: number
        }) => Promise<unknown>
      }
    }
    userEvent: { keyboard: (text: string) => Promise<unknown> }
    settle: () => Promise<void>
    check: (label: string) => void
  }
): Promise<void>

/** Opens a context menu's submenu and goes into it: how its row, a highlighted and a plain one draw. */
export function openSubmenuRow(
  container: ParentNode,
  options: {
    userEvent: {
      click: (
        element: Element,
        options: { button: "right" }
      ) => Promise<unknown>
      hover: (element: Element) => Promise<unknown>
    }
    /** Waits until `holds` answers true. */
    poll: (holds: () => boolean) => Promise<unknown>
  }
): Promise<() => { open: string; highlighted: string; plain: string }>

/** Two animation frames. */
export function frames(): Promise<void>

/**
 * The headings of the first month in `container`'s calendar, the week number's left out: each
 * one's text, and its column's width in whole pixels.
 */
export function weekdayHeadings(
  container: ParentNode
): { text: string; width: number }[]

/** Presses the first label: whether its control was checked before and is after, and the control. */
export function pressLabel(
  container: ParentNode,
  options: {
    page: {
      getByTestId: (id: string) => {
        click: (options?: { timeout?: number }) => Promise<unknown>
      }
    }
    settle: () => Promise<void>
  }
): Promise<{ before: boolean; after: boolean; control: string }>
