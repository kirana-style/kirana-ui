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
  viewChild,
  viewChildren,
} from "@angular/core"
import type { OnInit } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"
import { injectVirtualizer } from "@tanstack/angular-virtual"

import {
  containerSize,
  fontSize,
  lineHeight,
  space,
} from "../../../core/scales"
import { axes } from "../../../core/axes"
import { radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../ui/command"

type Row = { value: string; label: string; group: string }

const groups = ["File", "Edit", "View", "Go", "Run", "Terminal"]
const verbs = ["Open", "Close", "Rename", "Duplicate", "Move", "Share"]

const commands: Row[] = Array.from({ length: 5_000 }, (_, index) => {
  const group = groups[index % groups.length]!
  const verb = verbs[Math.floor(index / groups.length) % verbs.length]!
  return {
    value: `command-${index + 1}`,
    label: `${group}: ${verb} ${index + 1}`,
    group,
  }
})

const styles = {
  // The command menu's frame, as its demo draws it.
  framed: css({
    maxWidth: containerSize.sm,
    // Nova's and Vega's corners are `rounded-xl!`: a caller's corners do not reach them.
    borderRadius: {
      "*": null,
      base: radius.lg,
      [axes.style.nova]: radius.xl,
      [axes.style.vega]: radius.xl,
    },
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
  }),
  column: css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: space[3],
    width: "100%",
  }),
  ran: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
  // As tall as every command together: what the list scrolls through.
  sizer: css({ position: "relative", width: "100%" }),
  // The commands drawn, moved down to their place among all of them.
  window: css({
    position: "absolute",
    insetBlockStart: 0,
    insetInlineStart: 0,
    width: "100%",
  }),
}

/** The command list `element` is in, read each time it is asked for: what scrolls. */
function listOf(element: HTMLElement): ElementRef<HTMLElement> {
  return {
    get nativeElement() {
      return element.closest<HTMLElement>(
        '[data-slot="command-list"]'
      ) as HTMLElement
    },
  }
}

/** The commands in view, in the list around them. */
@Component({
  selector: "command-virtual-rows",
  imports: [CommandItem, SxDirective],
  host: { style: "display: contents" },
  template: `
    <div
      #sizer
      [sx]="styles.sizer"
      [style.height.px]="virtualizer.getTotalSize()"
    >
      <div [sx]="styles.window" [style.transform]="moved()">
        @for (each of drawn(); track each.row.value) {
          <div kuiCommandItem [index]="each.index" [value]="each.row.value">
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
  readonly #element = inject(ElementRef).nativeElement as HTMLElement
  /** The list, which scrolls. */
  readonly #list = listOf(this.#element)
  // The commands start below the list's padding and the group's, which each style sets.
  readonly #offset = signal(0)

  protected readonly virtualizer = injectVirtualizer(() => ({
    scrollElement: this.#list,
    count: this.shown().length,
    estimateSize: () => 32,
    overscan: 8,
    scrollMargin: this.#offset(),
  }))

  protected readonly drawn = computed(() =>
    this.virtualizer.getVirtualItems().map((each) => ({
      index: each.index,
      row: this.shown()[each.index]!,
    }))
  )
  protected readonly moved = computed(() => {
    const offset = this.#offset()
    const start = this.virtualizer.getVirtualItems()[0]?.start ?? offset
    return `translateY(${start - offset}px)`
  })

  private readonly sizer = viewChild.required("sizer", { read: ElementRef })
  private readonly items = viewChildren(CommandItem)

  // A command asked for before the rows are first drawn: the virtualizer finds the list it
  // scrolls once they are.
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
      const list = this.#list.nativeElement
      const sizer = this.sizer().nativeElement as HTMLElement
      if (list)
        this.#offset.set(
          sizer.getBoundingClientRect().top -
            list.getBoundingClientRect().top +
            list.scrollTop
        )
      this.#drawn = true
      if (this.#asked !== undefined) this.virtualizer.scrollToIndex(this.#asked)
    })
    inject(DestroyRef).onDestroy(() => {
      this.scrollTo().current = () => {}
    })
    // Each command drawn is measured, and followed as its size changes: an item's own element
    // draws nothing, its row is the one it draws.
    afterRenderEffect(() => {
      for (const item of this.items())
        this.virtualizer.measureElement(item.element)
    })
    // Each search starts at its first command; a new list starts there already.
    let searched: readonly Row[] | undefined
    afterRenderEffect(() => {
      const shown = this.shown()
      if (searched !== undefined && shown !== searched)
        this.#list.nativeElement?.scrollTo({ top: 0 })
      searched = shown
    })
  }
}

@Component({
  selector: "command-virtualized",
  imports: [
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandList,
    SxDirective,
    VirtualRows,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.column">
        <div
          kuiCommand
          [virtualized]="collection()"
          aria-label="Commands"
          [sx]="styles.framed"
          (inputValueChanged)="query.set($event.value)"
          (itemSelected)="run($event.value)"
        >
          <div kuiCommandInput placeholder="Search 5,000 commands..."></div>
          <div kuiCommandList>
            <div kuiCommandEmpty>No results found.</div>
            <div kuiCommandGroup>
              <command-virtual-rows [shown]="shown()" [scrollTo]="scrollTo" />
            </div>
          </div>
        </div>
        <p [sx]="styles.ran" aria-live="polite">
          @if (ran(); as row) {
            Ran "{{ row.label }}".
          } @else {
            Choose a command to run it.
          }
        </p>
      </div>
    </div>
  `,
})
export default class CommandVirtualized {
  // What was typed: the commands are filtered here, not by the menu.
  protected readonly query = signal("")
  protected readonly ran = signal<Row | null>(null)
  // How the list brings a command into view.
  protected readonly scrollTo = { current: (_index: number) => {} }

  protected readonly shown = computed(() => {
    const text = this.query().trim().toLowerCase()
    return text
      ? commands.filter((command) => command.label.toLowerCase().includes(text))
      : commands
  })

  // Every command, drawn or not: the keys move through all of them and ask for one to be drawn.
  protected readonly collection = computed(() => {
    const shown = this.shown()
    return {
      count: shown.length,
      label: (index: number) => shown[index]?.label ?? "",
      indexOf: (value: unknown) =>
        shown.findIndex((command) => command.value === value),
      scrollToIndex: (index: number) => this.scrollTo.current(index),
    }
  })

  protected readonly page = page
  protected readonly styles = styles

  protected run(value: string) {
    this.ran.set(commands.find((command) => command.value === value) ?? null)
  }
}
