/**
 * cmdk's command menu on ui-sdk's command (`uiCommand`): the items register from the markup, what
 * is typed filters and ranks them (ui-sdk's fuzzy match, as cmdk's own) by their text (or their
 * `value`, as cmdk's) and keywords, groups with no match leave, the first match is highlighted
 * (ui-sdk's `data-highlighted`, which the style module reads beside cmdk's `data-selected`), and
 * choosing an item calls its `select`. The markup keeps cmdk's attributes (`cmdk-item` …), which
 * the command's styles read, and its list's sizer.
 */
import {
  Component,
  Directive,
  ElementRef,
  afterEveryRender,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
} from "@angular/core"
import type { OnInit } from "@angular/core"
import {
  Command as UiCommand,
  CommandEmpty as UiCommandEmpty,
  CommandGroup as UiCommandGroup,
  CommandInput as UiCommandInput,
  CommandItem as UiCommandItem,
  CommandList as UiCommandList,
  CommandSeparator as UiCommandSeparator,
} from "@ui-sdk/angular/command"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { feedHostInput, setHostInput } from "../../../lib/angular/host-input"
import { injectLabels } from "../../../lib/angular/labels-provider"
import {
  holdAttributes,
  KeepSlot,
  keepSlot,
} from "../../../lib/angular/uisdk-slot"
import { command } from "../../../styles/command.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./dialog"
import { InputGroup, InputGroupAddon } from "./input-group"

let next = 0

/** ui-sdk's arrows wrap from the last item to the first; cmdk's stop at either end. */
const stopAtEnds = (root: UiCommand) => setHostInput(root.loop, false)

/**
 * The menu: `<div kuiCommand>`, holding its input and list, on ui-sdk's command. `shouldFilter`
 * false leaves the filtering to the caller: ui-sdk's `filter` is then `false`, every item shown.
 */
@Directive({
  selector: "[kuiCommand]",
  providers: [provideSxPart()],
  hostDirectives: [UiCommand],
  host: {
    "cmdk-root": "",
    tabindex: "-1",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class Command implements OnInit {
  readonly shouldFilter = input(true, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(command.root, this.sx()))
  private readonly root = inject(UiCommand)
  private readonly feed = feedHostInput(this.root.filter, () =>
    this.shouldFilter() ? undefined : false
  )

  constructor() {
    keepSlot("command")
    stopAtEnds(this.root)
  }

  ngOnInit() {
    this.feed()
  }
}

/**
 * A command in a dialog: `<kui-command-dialog [(open)]>` around its input and list, as React's
 * `CommandDialog`; its element is ui-sdk's command root, drawing nothing and named by no slot (React's
 * command is inside the dialog, in the page only while it is open). Its title and description are
 * for screen readers.
 */
@Component({
  selector: "kui-command-dialog",
  imports: [
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    SxDirective,
  ],
  hostDirectives: [UiCommand],
  host: { style: "display: contents" },
  template: `
    <ng-container
      kuiDialog
      [open]="open()"
      (openChange)="openChange.emit(!!$event)"
    >
      <div kuiDialogHeader [sx]="hidden">
        <h2 kuiDialogTitle>{{ title() ?? labels().title }}</h2>
        <p kuiDialogDescription>{{ description() ?? labels().description }}</p>
      </div>
      <div
        kuiDialogContent
        [sx]="content()"
        [showCloseButton]="showCloseButton()"
      >
        <ng-content />
      </div>
    </ng-container>
  `,
})
class CommandDialog {
  readonly open = input(undefined, {
    transform: (value: unknown) =>
      value === undefined ? undefined : booleanAttribute(value),
  })
  readonly openChange = output<boolean>()
  readonly title = input<string | undefined>()
  readonly description = input<string | undefined>()
  readonly showCloseButton = input(false, { transform: booleanAttribute })
  readonly sx = input<SxInput>()
  protected readonly labels = injectLabels("command")
  protected readonly hidden = visuallyHidden
  protected readonly content = computed(
    () => [command.dialog, this.sx()] as SxInput
  )

  constructor() {
    holdAttributes((name) => name === "data-slot")("data-slot")
    stopAtEnds(inject(UiCommand))
  }
}

/**
 * The command's input alone, with no group or icon around it: `<input kuiCommandField>`, a search
 * box of the caller's own inside `kuiCommand`. The arrows move the highlight and Enter chooses from
 * it, and it is the command's combobox; a caller hears what is typed through its `(input)`.
 */
@Directive({
  selector: "[kuiCommandField]",
  providers: [provideSxPart()],
  hostDirectives: [UiCommandInput],
  host: {
    "cmdk-input": "",
    autocomplete: "off",
    autocorrect: "off",
    spellcheck: "false",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class CommandField {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(command.input, this.sx()))

  constructor() {
    keepSlot("command-input")
  }
}

/**
 * The search field: `<div kuiCommandInput placeholder="…">`, its wrapper, holding the command's
 * input in an input group with its search icon. The caller's `sx` goes on the input, as React's.
 */
@Component({
  selector: "[kuiCommandInput]",
  imports: [
    CommandField,
    IconPlaceholder,
    InputGroup,
    InputGroupAddon,
    SxDirective,
  ],
  host: {
    "data-slot": "command-input-wrapper",
    "[class]": "wrapper",
  },
  template: `
    <div kuiInputGroup [sx]="group">
      <input
        kuiCommandField
        [attr.placeholder]="placeholder() ?? null"
        [sx]="sx()"
      />
      <div kuiInputGroupAddon>
        <svg
          iconPlaceholder
          lucide="SearchIcon"
          tabler="IconSearch"
          hugeicons="SearchIcon"
          phosphor="MagnifyingGlassIcon"
          remixicon="RiSearchLine"
          [sx]="icon"
        ></svg>
      </div>
    </div>
  `,
})
class CommandInput {
  readonly placeholder = input<string>()
  readonly sx = input<SxInput>()
  protected readonly wrapper = partSx(command.inputWrapper, undefined).class
  protected readonly group = command.inputGroup
  protected readonly icon = command.inputIcon
}

/**
 * The list of results: `<div kuiCommandList>`, ui-sdk's list, scrolling, its items in cmdk's sizer.
 * ui-sdk's command counts its items again only when its state changes, and leaves out those out of
 * the page: items projected into a dialog are made while it is closed, so when it opens they are
 * not counted, the list reads as empty (its empty message shown, nothing highlighted) until
 * something is typed. When the list comes into the page, its query is set and set back, which has
 * ui-sdk count them and highlight the first.
 */
@Component({
  selector: "[kuiCommandList]",
  providers: [provideSxPart()],
  hostDirectives: [UiCommandList],
  host: {
    "cmdk-list": "",
    "[attr.aria-label]": "ariaLabel() ?? labels().list",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `<div cmdk-list-sizer><ng-content /></div>`,
})
class CommandList {
  readonly sx = input<SxInput>()
  /** The list's name, which a screen reader announces: "Suggestions". */
  readonly ariaLabel = input<string | undefined>(undefined, {
    alias: "aria-label",
  })
  protected readonly labels = injectLabels("command")
  protected readonly part = computed(() => partSx(command.list, this.sx()))

  constructor() {
    keepSlot("command-list")
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
    const api = inject(UiCommand).handle.api
    let inPage = true
    afterEveryRender(() => {
      if (host.isConnected && !inPage) {
        const query = api.getQuery()
        api.setQuery(`${query} `)
        api.setQuery(query)
      }
      inPage = host.isConnected
    })
  }
}

/** The empty part's slot while nothing matches, ui-sdk's own never. */
@Directive({ selector: "[kuiCommandEmptySlot]" })
class CommandEmptySlot {
  readonly kuiCommandEmptySlot = input(false)

  constructor() {
    const write = holdAttributes((name) => name === "data-slot")
    effect(() =>
      write("data-slot", this.kuiCommandEmptySlot() ? "command-empty" : null)
    )
  }
}

/**
 * What it says when nothing matches: ui-sdk's empty part (`role="status"`), which keeps its live
 * region in the page so the message is announced when it appears, its message out of it until
 * then; it is drawn as cmdk's (`cmdk-empty`, its slot and its style) only while nothing matches,
 * as cmdk's empty is in the page only then. Its own element draws nothing.
 */
@Component({
  selector: "[kuiCommandEmpty]",
  imports: [CommandEmptySlot, UiCommandEmpty],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      uiCommandEmpty
      [kuiCommandEmptySlot]="shown()"
      [attr.cmdk-empty]="shown() ? '' : null"
      [class]="shown() ? part().class : ''"
      [style]="shown() ? part().style : null"
    >
      <ng-content />
    </div>
  `,
})
class CommandEmpty {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(command.empty, this.sx()))
  private readonly empty = viewChild.required(UiCommandEmpty)
  protected readonly shown = computed(() => this.empty().state().empty)
}

/**
 * A group of items under its `heading`, ui-sdk's group, gone while none of them matches. Its
 * heading is cmdk's (`cmdk-group-heading`), with no slot of its own, and names the group.
 */
@Component({
  selector: "[kuiCommandGroup]",
  providers: [provideSxPart()],
  hostDirectives: [UiCommandGroup],
  host: {
    "cmdk-group": "",
    "[attr.aria-labelledby]": "heading() ? headingId : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    @if (heading()) {
      <div cmdk-group-heading [id]="headingId">{{ heading() }}</div>
    }
    <div cmdk-group-items><ng-content /></div>
  `,
})
class CommandGroup {
  readonly heading = input<string>()
  readonly sx = input<SxInput>()
  protected readonly headingId = `kui-command-group-heading-${next++}`
  protected readonly part = computed(() => partSx(command.group, this.sx()))

  constructor() {
    keepSlot("command-group")
  }
}

/** A line between groups, ui-sdk's separator, gone while something is typed, as cmdk's. */
@Directive({
  selector: "[kuiCommandSeparator]",
  providers: [provideSxPart()],
  hostDirectives: [UiCommandSeparator],
  host: {
    "cmdk-separator": "",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class CommandSeparator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(command.separator, this.sx()))

  constructor() {
    keepSlot("command-separator")
  }
}

/**
 * An item: `<div kuiCommandItem (select)="…">`, ui-sdk's item. Its `value` is what it is matched by
 * and known as, its text when not given, as cmdk's (ui-sdk matches an item's `label`); `keywords`
 * match too. It is drawn here, inside an element that draws nothing, as the row cmdk draws.
 */
@Component({
  selector: "[kuiCommandItem]",
  imports: [IconPlaceholder, KeepSlot, SxDirective, UiCommandItem],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <div
      #row
      uiCommandItem
      kuiSlot="command-item"
      cmdk-item
      [value]="value()"
      [label]="label()"
      [keywords]="keywords()"
      [disabled]="disabled()"
      (select)="select.emit(label() ?? '')"
      [class]="part().class"
      [style]="part().style"
    >
      <ng-content />
      <svg
        iconPlaceholder
        lucide="CheckIcon"
        tabler="IconCheck"
        hugeicons="Tick02Icon"
        phosphor="CheckIcon"
        remixicon="RiCheckLine"
        [sx]="indicator"
      ></svg>
    </div>
  `,
})
class CommandItem {
  readonly value = input<string>()
  readonly keywords = input<string[]>([])
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly select = output<string>()
  readonly sx = input<SxInput>()
  protected readonly indicator = command.itemIndicator
  private readonly row = viewChild.required<ElementRef<HTMLElement>>("row")
  /** The row's text, once it is drawn. */
  private readonly text = signal<string | undefined>(undefined)
  /** What ui-sdk matches it by: the caller's value, else its text. */
  protected readonly label = computed(
    () => this.value() ?? (this.text() || undefined)
  )
  protected readonly part = computed(() => partSx(command.item, this.sx()))

  constructor() {
    afterNextRender(() =>
      this.text.set(this.row().nativeElement.textContent?.trim() ?? "")
    )
  }
}

/** A keyboard shortcut at an item's end. */
@Directive({
  selector: "[kuiCommandShortcut]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "command-shortcut",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class CommandShortcut {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(command.shortcut, this.sx()))
}

export {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandField,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
}
