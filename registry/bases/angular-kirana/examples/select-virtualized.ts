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
import { KpPopupContent } from "@kirana-ui/angular"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { injectVirtualizer } from "@tanstack/angular-virtual"

import { space } from "../../../core/scales"
import { page } from "../../../styles/page.styles"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"

type Row = { value: string; label: string }

const rows: Row[] = Array.from({ length: 5_000 }, (_, index) => ({
  value: `item-${index + 1}`,
  label: `Item ${index + 1}`,
}))

const styles = {
  trigger: css({ width: { "*": null, base: space[48] } }),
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
 * (`*kpPopupContent`), so each opening starts a virtualizer of its own.
 */
@Component({
  selector: "select-virtual-rows",
  imports: [SelectItem, SxDirective],
  host: { style: "display: contents" },
  template: `
    <div [sx]="styles.sizer" [style.height.px]="virtualizer.getTotalSize()">
      <div [sx]="styles.window" [style.transform]="offset()">
        @for (
          each of virtualizer.getVirtualItems();
          track rows[each.index]!.value
        ) {
          <div
            kuiSelectItem
            #row
            [attr.data-index]="each.index"
            [index]="each.index"
            [value]="rows[each.index]!.value"
          >
            {{ rows[each.index]!.label }}
          </div>
        }
      </div>
    </div>
  `,
})
class VirtualRows implements OnInit {
  readonly scrollTo = input.required<{ current: (index: number) => void }>()
  protected readonly rows = rows
  protected readonly styles = styles
  /** The list, which scrolls: the element this one is drawn in. */
  readonly #list = drawnIn(inject(ElementRef).nativeElement as HTMLElement)
  // The rows start below the list's padding, which each style sets.
  readonly #padding = signal(0)

  protected readonly virtualizer = injectVirtualizer(() => ({
    scrollElement: this.#list,
    count: rows.length,
    estimateSize: () => 32,
    overscan: 8,
    scrollMargin: this.#padding(),
  }))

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
  }
}

@Component({
  selector: "select-virtualized",
  imports: [
    KpPopupContent,
    Select,
    SelectContent,
    SelectTrigger,
    SelectValue,
    SxDirective,
    VirtualRows,
  ],
  template: `
    <div [sx]="page.example">
      <ng-container
        kuiSelect
        [items]="rows"
        [virtualized]="collection"
        [defaultValue]="rows[3999]!.value"
      >
        <button kuiSelectTrigger [sx]="styles.trigger">
          <span kuiSelectValue placeholder="Select an item"></span>
        </button>
        <!-- The chosen row may not be drawn, so the list opens below the trigger, not over it. -->
        <div kuiSelectContent [alignItemWithTrigger]="false">
          <select-virtual-rows *kpPopupContent [scrollTo]="scrollTo" />
        </div>
      </ng-container>
    </div>
  `,
})
export default class SelectVirtualized {
  // How the open list brings a row into view, while it is open.
  protected readonly scrollTo = { current: (_index: number) => {} }

  // Every row, drawn or not: the keys and typing go through all of them, and the list opens on
  // the chosen one.
  protected readonly collection = {
    count: rows.length,
    label: (index: number) => rows[index]?.label ?? "",
    indexOf: (value: unknown) => rows.findIndex((row) => row.value === value),
    scrollToIndex: (index: number) => this.scrollTo.current(index),
  }

  protected readonly rows = rows
  protected readonly styles = styles
  protected readonly page = page
}
