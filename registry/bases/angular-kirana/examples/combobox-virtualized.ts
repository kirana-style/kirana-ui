import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  viewChildren,
} from "@angular/core"
import type { OnInit } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { injectVirtualizer } from "@tanstack/angular-virtual"

import { page } from "../../../styles/page.styles"
import {
  Combobox,
  ComboboxContent,
  ComboboxEachOpening,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "../ui/combobox"

type Row = { value: string; label: string }

const rows: Row[] = Array.from({ length: 10_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}))

const styles = {
  // As tall as every row together: what the list scrolls through.
  sizer: css({ position: "relative", width: "100%" }),
  // The rows drawn, moved down to their place among all of them.
  window: css({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100%",
  }),
}

/**
 * The element `element` is drawn in, read each time it is asked for: the list the rows scroll in,
 * the virtualizer's `scrollElement`. The rows are made before the popup puts them in its list, so
 * the list is not there yet as they are made.
 */
function drawnIn(element: HTMLElement): ElementRef<HTMLElement> {
  return {
    get nativeElement() {
      // None until they are drawn in it: the virtualizer then has nothing to scroll yet.
      return element.parentElement as HTMLElement
    },
  }
}

/**
 * The rows in view, in the list around them. It is in the page while the list is
 * (`*kuiComboboxEachOpening`), so each opening starts a virtualizer of its own.
 */
@Component({
  selector: "combobox-virtual-rows",
  imports: [ComboboxItem, SxDirective],
  host: { style: "display: contents" },
  template: `
    <div [sx]="styles.sizer" [style.height.px]="virtualizer.getTotalSize()">
      <div [sx]="styles.window" [style.transform]="offset()">
        <!-- Keyed by place and value: the list keeps the place a row first had, and the value it
             was made with, so a row kept while the filter moves it, or a place the filter gives
             another row, would answer to its old one. -->
        @for (each of drawn(); track each.key) {
          <div
            kuiComboboxItem
            #row
            [attr.data-index]="each.index"
            [index]="each.index"
            [value]="each.row"
          >
            {{ each.row.label }}
          </div>
        }
      </div>
    </div>
  `,
})
class VirtualRows implements OnInit {
  readonly shown = input.required<readonly Row[]>()
  readonly scrollTo = input.required<{ current: (index: number) => void }>()
  protected readonly styles = styles
  /** The list, which scrolls: the element this one is drawn in. */
  readonly #list = drawnIn(inject(ElementRef).nativeElement as HTMLElement)
  // The rows start below the list's padding, which each style sets.
  readonly #padding = signal(0)

  protected readonly virtualizer = injectVirtualizer(() => ({
    scrollElement: this.#list,
    count: this.shown().length,
    estimateSize: () => 32,
    overscan: 8,
    scrollMargin: this.#padding(),
  }))

  protected readonly drawn = computed(() =>
    this.virtualizer.getVirtualItems().map((each) => {
      const row = this.shown()[each.index]!
      return { index: each.index, row, key: `${each.key} ${row.value}` }
    })
  )
  protected readonly offset = computed(() => {
    const padding = this.#padding()
    const start = this.virtualizer.getVirtualItems()[0]?.start ?? padding
    return `translateY(${start - padding}px)`
  })

  private readonly rowElements = viewChildren("row", { read: ElementRef })

  // A row asked for before the rows are first drawn: the popup asks for its chosen row as it
  // opens, and the virtualizer finds the list it scrolls once they are drawn.
  #asked: number | undefined
  #drawn = false

  ngOnInit() {
    this.scrollTo().current = (index) => {
      if (this.#drawn) this.virtualizer.scrollToIndex(index)
      else this.#asked = index
    }
  }

  constructor() {
    afterNextRender(() => {
      const list = getComputedStyle(this.#list.nativeElement)
      this.#padding.set(parseFloat(list.paddingTop))
      this.#drawn = true
      if (this.#asked !== undefined) this.virtualizer.scrollToIndex(this.#asked)
    })
    inject(DestroyRef).onDestroy(() => {
      this.scrollTo().current = () => {}
    })
    // Each row drawn is measured, and followed as its size changes.
    afterRenderEffect(() => {
      for (const row of this.rowElements())
        this.virtualizer.measureElement(row.nativeElement as HTMLElement)
    })
    // A new search starts at its first row; a new list starts there already.
    let searched: readonly Row[] | undefined
    afterRenderEffect(() => {
      const shown = this.shown()
      if (searched !== undefined && shown !== searched)
        this.#list.nativeElement.scrollTo({ top: 0 })
      searched = shown
    })
  }
}

@Component({
  selector: "combobox-virtualized",
  imports: [
    Combobox,
    ComboboxContent,
    ComboboxEachOpening,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxList,
    SxDirective,
    VirtualRows,
  ],
  template: `
    <div [sx]="page.example">
      <ng-container
        kuiCombobox
        [virtualized]="collection()"
        (inputValueChanged)="filter($event.value, $event.details.reason)"
      >
        <div kuiComboboxInput placeholder="Search 10,000 items"></div>
        <div kuiComboboxContent>
          <div kuiComboboxEmpty>No items found.</div>
          <div kuiComboboxList>
            <combobox-virtual-rows
              *kuiComboboxEachOpening
              [shown]="shown()"
              [scrollTo]="scrollTo"
            />
          </div>
        </div>
      </ng-container>
    </div>
  `,
})
export default class ComboboxVirtualized {
  // What was typed: the rows are filtered here, not by the combobox.
  readonly #query = signal("")
  // How the open list brings a row into view, while it is open.
  protected readonly scrollTo = { current: (_index: number) => {} }

  protected readonly shown = computed(() => {
    const text = this.#query().trim().toLowerCase()
    return text
      ? rows.filter((row) => row.label.toLowerCase().includes(text))
      : rows
  })

  // Every row, drawn or not: the keys move through all of them and ask for a row to be drawn.
  protected readonly collection = computed(() => {
    const shown = this.shown()
    return {
      count: shown.length,
      label: (index: number) => shown[index]?.label ?? "",
      indexOf: (value: unknown) => shown.indexOf(value as Row),
      scrollToIndex: (index: number) => this.scrollTo.current(index),
    }
  })

  protected readonly page = page

  // A chosen row's label fills the input: only typing filters.
  protected filter(value: string, reason: string) {
    this.#query.set(reason === "input-change" ? value : "")
  }
}
