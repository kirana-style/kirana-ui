import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
} from "@angular/core"
import {
  Dialog as UiDialog,
  DialogBackdrop as UiDialogBackdrop,
  DialogClose as UiDialogClose,
  DialogContent as UiDialogContent,
  DialogDescription as UiDialogDescription,
  DialogTitle as UiDialogTitle,
  DialogTrigger as UiDialogTrigger,
} from "@ui-sdk/angular/dialog"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { injectLabels } from "../../../lib/angular/labels-provider"
import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { setHostInput } from "../../../lib/angular/host-input"
import { button } from "../../../styles/button.styles"
import { dialog } from "../../../styles/dialog.styles"
import { backdropMotion, modalMotion } from "../../../styles/overlay.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { buttonLabels } from "./button"

/**
 * A dialog: `<ng-container kuiDialog>` around its trigger and content, drawing no element, as Base
 * UI's root: ui-sdk's (`uiDialog`), its `[(open)]`, `defaultOpen` and `modal` its own. Base UI's
 * `disablePointerDismissal` is ui-sdk's `closeOnOutsidePress`, inverted: the root takes it and hands
 * it to ui-sdk's, which its caller cannot bind through it. Its backdrop and content render in the
 * body, as Base UI's portal puts them. Each part takes its ui-sdk part as a host directive.
 */
@Directive({
  selector: "[kuiDialog]",
  hostDirectives: [
    {
      directive: UiDialog,
      inputs: ["open", "defaultOpen", "modal"],
      outputs: ["openChange"],
    },
  ],
})
class Dialog {
  readonly disablePointerDismissal = input<boolean | undefined, unknown>(
    undefined,
    {
      transform: (value: unknown) =>
        value === undefined ? undefined : booleanAttribute(value),
    }
  )
  readonly #root = inject(UiDialog, { self: true })

  constructor() {
    setHostInput(this.#root.container, popupContainer())
    effect(() => {
      const disabled = this.disablePointerDismissal()
      setHostInput(
        this.#root.closeOnOutsidePress,
        disabled === undefined ? undefined : !disabled
      )
    })
  }
}

/** The button that opens it. */
@Directive({
  selector: "[kuiDialogTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DialogTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiDialogTrigger>`).
    keepSlot("dialog-trigger", { wins: true })
  }
}

/** Upstream's portal, a pass-through here: ui-sdk's content renders in the body itself. */
@Directive({ selector: "[kuiDialogPortal]" })
class DialogPortal {}

/** A button that closes it: `<button kuiButton kuiDialogClose variant="outline">`. */
@Directive({
  selector: "[kuiDialogClose]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogClose],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DialogClose {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    keepSlot("dialog-close", { wins: true })
  }
}

/** The close button in the content's corner, drawn as a Button (`ghost`, `icon-sm`). */
@Component({
  selector: "button[kuiDialogCornerClose]",
  imports: [IconPlaceholder, SxDirective],
  hostDirectives: [UiDialogClose],
  host: { type: "button", "[class]": "part" },
  template: `
    <svg
      iconPlaceholder
      lucide="XIcon"
      tabler="IconX"
      hugeicons="Cancel01Icon"
      phosphor="XIcon"
      remixicon="RiCloseLine"
    ></svg>
    <span [sx]="hidden">{{ label() }}</span>
  `,
})
class DialogCornerClose {
  readonly label = input.required<string>()
  protected readonly hidden = visuallyHidden
  protected readonly part = partSx(
    [button({ variant: "ghost", size: "icon-sm" }), dialog.close],
    undefined
  ).class

  constructor() {
    keepSlot("dialog-close")
  }
}

/**
 * What it shows: `<div kuiDialogContent>`, with its close button unless `showCloseButton` is false.
 * ui-sdk's backdrop and content are structural (in the page only while open): the part draws both
 * in its template, the caller's children projected into the content, and ui-sdk renders them in
 * the body. Its own element stays where it was written, drawing nothing, and the `dir` its caller
 * writes on it goes to the content.
 */
@Component({
  selector: "[kuiDialogContent]",
  imports: [DialogCornerClose, KeepSlot, UiDialogBackdrop, UiDialogContent],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <ng-template uiDialogBackdrop>
      <div kuiSlot="dialog-overlay" [class]="overlay"></div>
    </ng-template>
    <ng-template uiDialogContent [container]="container">
      <div
        kuiSlot="dialog-content"
        [attr.dir]="host.getAttribute('dir')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
        @if (showCloseButton()) {
          <button
            kuiDialogCornerClose
            [label]="closeLabel() ?? labels().close"
          ></button>
        }
      </div>
    </ng-template>
  `,
})
class DialogContent {
  readonly showCloseButton = input(true, { transform: booleanAttribute })
  /** The close button's name, which a screen reader announces: "Close". */
  readonly closeLabel = input<string | undefined>()
  protected readonly labels = injectLabels("dialog")
  readonly sx = input<SxInput>()
  // The caller's `dir` on the content (an RTL demo's), handed to the content it draws.
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly container = popupContainer()
  protected readonly overlay = partSx(
    [backdropMotion, dialog.overlay],
    undefined
  ).class
  protected readonly part = computed(() =>
    partSx([modalMotion, dialog.content], this.sx())
  )
}

@Directive({
  selector: "[kuiDialogHeader]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "dialog-header",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class DialogHeader {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(dialog.header, this.sx()))
}

/** The footer's Close button, an outline Button that closes the dialog. */
@Directive({
  selector: "button[kuiDialogFooterClose]",
  hostDirectives: [UiDialogClose],
  host: { type: "button", "[class]": "part" },
})
class DialogFooterClose {
  protected readonly part = partSx(button({ variant: "outline" }), undefined)
    .class

  constructor() {
    keepSlot("button")
    buttonLabels()
  }
}

/** Its footer, with a Close button at its end when `showCloseButton`. */
@Component({
  selector: "[kuiDialogFooter]",
  imports: [DialogFooterClose],
  providers: [provideSxPart()],
  host: {
    "data-slot": "dialog-footer",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <ng-content />
    @if (showCloseButton()) {
      <button kuiDialogFooterClose>{{ closeLabel() ?? labels().close }}</button>
    }
  `,
})
class DialogFooter {
  readonly showCloseButton = input(false, { transform: booleanAttribute })
  /** The close button's text: "Close". */
  readonly closeLabel = input<string | undefined>()
  protected readonly labels = injectLabels("dialog")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(dialog.footer, this.sx()))
}

/** Its title, which names the dialog. */
@Directive({
  selector: "h2[kuiDialogTitle]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogTitle],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DialogTitle {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(dialog.title, this.sx()))

  constructor() {
    keepSlot("dialog-title")
  }
}

/** Its description, which describes the dialog. */
@Directive({
  selector: "p[kuiDialogDescription]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogDescription],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class DialogDescription {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(dialog.description, this.sx())
  )

  constructor() {
    keepSlot("dialog-description")
  }
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
