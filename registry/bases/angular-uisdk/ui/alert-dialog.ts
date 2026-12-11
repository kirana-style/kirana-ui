import {
  Component,
  Directive,
  ElementRef,
  computed,
  inject,
  input,
} from "@angular/core"
import {
  AlertDialog as UiAlertDialog,
  AlertDialogBackdrop as UiAlertDialogBackdrop,
  AlertDialogClose as UiAlertDialogClose,
  AlertDialogContent as UiAlertDialogContent,
  AlertDialogDescription as UiAlertDialogDescription,
  AlertDialogTitle as UiAlertDialogTitle,
  AlertDialogTrigger as UiAlertDialogTrigger,
} from "@ui-sdk/angular/alert-dialog"
import { partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import {
  KeepSlot,
  keepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { setHostInput } from "../../../lib/angular/host-input"
import { button } from "../../../styles/button.styles"
import { alertDialog } from "../../../styles/alert-dialog.styles"
import { backdropMotion, modalMotion } from "../../../styles/overlay.styles"
import { buttonLabels } from "./button"

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

/**
 * A dialog that asks for an answer: `<ng-container kuiAlertDialog>` around its trigger and content,
 * drawing no element, as Base UI's root: ui-sdk's (`uiAlertDialog`), always modal, a press outside
 * it never closing it, its `[(open)]` and `defaultOpen` its own. Its backdrop and content render in
 * the body, as Base UI's portal puts them. Each part takes its ui-sdk part as a host directive.
 */
@Directive({
  selector: "[kuiAlertDialog]",
  hostDirectives: [
    {
      directive: UiAlertDialog,
      inputs: ["open", "defaultOpen"],
      outputs: ["openChange"],
    },
  ],
})
class AlertDialog {
  constructor() {
    setHostInput(
      inject(UiAlertDialog, { self: true }).container,
      popupContainer()
    )
  }
}

/** The button that opens it. */
@Directive({
  selector: "[kuiAlertDialogTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiAlertDialogTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class AlertDialogTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiAlertDialogTrigger>`).
    keepSlot("alert-dialog-trigger", { wins: true })
  }
}

/** Upstream's portal, a pass-through here: ui-sdk's content renders in the body itself. */
@Directive({ selector: "[kuiAlertDialogPortal]" })
class AlertDialogPortal {}

/** A button that closes it: `<button kuiButton kuiAlertDialogClose variant="outline">`. */
@Directive({
  selector: "[kuiAlertDialogClose]",
  providers: [provideSxPart()],
  hostDirectives: [UiAlertDialogClose],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class AlertDialogClose {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    keepSlot("alert-dialog-close", { wins: true })
  }
}

/**
 * What it shows: `<div kuiAlertDialogContent size="sm">`. ui-sdk's backdrop and content are
 * structural (in the page only while open): the part draws both in its template, the caller's
 * children projected into the content, and ui-sdk renders them in the body. Its own element stays
 * where it was written, drawing nothing, and the `dir` its caller writes on it goes to the content.
 */
@Component({
  selector: "[kuiAlertDialogContent]",
  imports: [KeepSlot, UiAlertDialogBackdrop, UiAlertDialogContent],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <ng-template uiAlertDialogBackdrop>
      <div kuiSlot="alert-dialog-overlay" [class]="overlay"></div>
    </ng-template>
    <ng-template uiAlertDialogContent [container]="container">
      <div
        kuiSlot="alert-dialog-content"
        [attr.data-size]="size()"
        [attr.dir]="host.getAttribute('dir')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
      </div>
    </ng-template>
  `,
})
class AlertDialogContent {
  readonly size = input<"default" | "sm">("default")
  readonly sx = input<SxInput>()
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly container = popupContainer()
  protected readonly overlay = partSx(
    [backdropMotion, alertDialog.overlay],
    undefined
  ).class
  protected readonly part = computed(() =>
    partSx([modalMotion, alertDialog.content], this.sx())
  )
}

@Directive({
  selector: "[kuiAlertDialogHeader]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "alert-dialog-header",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AlertDialogHeader {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(alertDialog.header, this.sx())
  )
}

@Directive({
  selector: "[kuiAlertDialogFooter]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "alert-dialog-footer",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AlertDialogFooter {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(alertDialog.footer, this.sx())
  )
}

/** An icon or picture above its title. */
@Directive({
  selector: "[kuiAlertDialogMedia]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "alert-dialog-media",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AlertDialogMedia {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(alertDialog.media, this.sx()))
}

/** The action it asks for, drawn as a Button. */
@Directive({
  selector: "button[kuiAlertDialogAction]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "alert-dialog-action",
    "[attr.type]": "isButton ? 'button' : null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AlertDialogAction {
  readonly variant = input<ButtonVariants["variant"]>("default")
  readonly size = input<ButtonVariants["size"]>("default")
  readonly sx = input<SxInput>()
  protected readonly isButton =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName ===
    "BUTTON"
  protected readonly part = computed(() =>
    partSx(button({ variant: this.variant(), size: this.size() }), this.sx())
  )

  constructor() {
    buttonLabels()
  }
}

/** The button that cancels: an outline Button that closes it. */
@Directive({
  selector: "button[kuiAlertDialogCancel]",
  providers: [provideSxPart()],
  hostDirectives: [UiAlertDialogClose],
  host: {
    type: "button",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class AlertDialogCancel {
  readonly variant = input<ButtonVariants["variant"]>("outline")
  readonly size = input<ButtonVariants["size"]>("default")
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(button({ variant: this.variant(), size: this.size() }), this.sx())
  )

  constructor() {
    keepSlot("alert-dialog-cancel")
    buttonLabels()
  }
}

/** Its title, which names the dialog. */
@Directive({
  selector: "h2[kuiAlertDialogTitle]",
  providers: [provideSxPart()],
  hostDirectives: [UiAlertDialogTitle],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class AlertDialogTitle {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(alertDialog.title, this.sx()))

  constructor() {
    keepSlot("alert-dialog-title")
  }
}

/** Its description, which describes the dialog. */
@Directive({
  selector: "p[kuiAlertDialogDescription]",
  providers: [provideSxPart()],
  hostDirectives: [UiAlertDialogDescription],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class AlertDialogDescription {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(alertDialog.description, this.sx())
  )

  constructor() {
    keepSlot("alert-dialog-description")
  }
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
