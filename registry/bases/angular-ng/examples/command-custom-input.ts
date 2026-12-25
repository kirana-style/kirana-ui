import { Component, computed, signal } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { css } from "@kirana-style/core"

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
  CommandField,
  CommandGroup,
  CommandItem,
  CommandList,
} from "../ui/command"

type Doc = { value: string; title: string; section: string }

const docs: Doc[] = [
  { value: "installation", title: "Installation", section: "Get started" },
  { value: "cli", title: "CLI", section: "Get started" },
  { value: "theming", title: "Theming", section: "Design system" },
  { value: "dark-mode", title: "Dark mode", section: "Design system" },
  { value: "command", title: "Command", section: "Components" },
  { value: "dialog", title: "Dialog", section: "Components" },
]

const sections = [...new Set(docs.map((doc) => doc.section))]

/** Every word typed, in any order, is in the page's title or its section's name. */
function matches(doc: Doc, query: string) {
  const text = `${doc.title} ${doc.section}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}

const styles = {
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
  // The search box's own head: the input and how many pages it found, over a line.
  head: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
    paddingInline: space[3],
    borderBottomWidth: "1px",
    borderBottomStyle: "solid",
    borderBottomColor: theme.border,
  }),
  field: css({ height: space[10], minWidth: 0 }),
  count: css({
    flexShrink: 0,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  opened: css({
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),
}

@Component({
  selector: "command-custom-input",
  imports: [
    Command,
    CommandEmpty,
    CommandField,
    CommandGroup,
    CommandItem,
    CommandList,
    SxDirective,
  ],
  template: `
    <div [sx]="page.example">
      <div [sx]="styles.column">
        <div kuiCommand [shouldFilter]="false" [sx]="styles.framed">
          <div [sx]="styles.head">
            <input
              kuiCommandField
              placeholder="Search the docs..."
              [sx]="styles.field"
              (input)="search($event)"
            />
            <span [sx]="styles.count">
              {{ shown().length }} of {{ docs.length }}
            </span>
          </div>
          <div kuiCommandList>
            <div kuiCommandEmpty>No pages found.</div>
            @for (group of groups(); track group.section) {
              <div kuiCommandGroup [heading]="group.section">
                @for (doc of group.rows; track doc.value) {
                  <div kuiCommandItem [value]="doc.value" (select)="open(doc)">
                    {{ doc.title }}
                  </div>
                }
              </div>
            }
          </div>
        </div>
        <p [sx]="styles.opened" aria-live="polite">
          @if (opened(); as doc) {
            Opened {{ doc.title }}.
          } @else {
            Choose a page to open it.
          }
        </p>
      </div>
    </div>
  `,
})
export default class CommandCustomInput {
  // What was typed: the pages are filtered here, not by the menu.
  protected readonly query = signal("")
  protected readonly opened = signal<Doc | null>(null)
  protected readonly docs = docs
  protected readonly shown = computed(() =>
    docs.filter((doc) => matches(doc, this.query()))
  )
  /** Each section with the pages it still shows; a section with none is left out. */
  protected readonly groups = computed(() =>
    sections
      .map((section) => ({
        section,
        rows: this.shown().filter((doc) => doc.section === section),
      }))
      .filter((group) => group.rows.length > 0)
  )

  protected readonly styles = styles
  protected readonly page = page

  protected search(event: Event) {
    this.query.set((event.target as HTMLInputElement).value)
  }

  protected open(doc: Doc) {
    this.opened.set(doc)
  }
}
