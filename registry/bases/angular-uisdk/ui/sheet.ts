import {
  Component,
  Directive,
  ElementRef,
  booleanAttribute,
  computed,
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
import { sheet } from "../../../styles/sheet.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"

/**
 * A panel that slides in from a side: `<ng-container kuiSheet>` around its trigger and content,
 * drawing no element, a dialog as Base UI's it is built on: ui-sdk's dialog root (`uiDialog`), its
 * `[(open)]` and `defaultOpen` its own. ui-sdk has no sheet of its own, so its parts are the
 * dialog's. Its backdrop and panel render in the body, as Base UI's portal puts them.
 */
@Directive({
  selector: "[kuiSheet]",
  hostDirectives: [
    {
      directive: UiDialog,
      inputs: ["open", "defaultOpen"],
      outputs: ["openChange"],
    },
  ],
})
class Sheet {
  constructor() {
    setHostInput(inject(UiDialog, { self: true }).container, popupContainer())
  }
}

/** The button that opens it. */
@Directive({
  selector: "[kuiSheetTrigger]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogTrigger],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class SheetTrigger {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    // Over the slot of a part on the same element (`<button kuiButton kuiSheetTrigger>`).
    keepSlot("sheet-trigger", { wins: true })
  }
}

/** Upstream's portal, a pass-through here: ui-sdk's content renders in the body itself. */
@Directive({ selector: "[kuiSheetPortal]" })
class SheetPortal {}

/** A button that closes it: `<button kuiButton kuiSheetClose variant="outline">`. */
@Directive({
  selector: "[kuiSheetClose]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogClose],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class SheetClose {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(undefined, this.sx()))

  constructor() {
    keepSlot("sheet-close", { wins: true })
  }
}

/** The close button in the content's corner, drawn as a Button (`ghost`, `icon-sm`). */
@Component({
  selector: "button[kuiSheetCornerClose]",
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
class SheetCornerClose {
  readonly label = input.required<string>()
  protected readonly hidden = visuallyHidden
  protected readonly part = partSx(
    [button({ variant: "ghost", size: "icon-sm" }), sheet.close],
    undefined
  ).class

  constructor() {
    keepSlot("sheet-close")
  }
}

/**
 * Keeps the panel's slot, `sheet-content` or the one the content's caller names (`popupSlot`):
 * ui-sdk binds the panel, which is in the page only while open, so its slot is read then.
 */
@Directive({ selector: "[kuiSheetPopupSlot]" })
class SheetPopupSlot {
  constructor() {
    keepSlot(inject(SheetContent).popupSlot() ?? "sheet-content")
  }
}

/**
 * The panel, against a side of the page (`side`, `right` by default), with its close button unless
 * `showCloseButton` is false. ui-sdk's backdrop and content are structural (in the page only while
 * open): the part draws both in its template, the caller's children projected into the panel, and
 * ui-sdk renders them in the body. Its own element stays where it was written, drawing nothing,
 * and the `dir` its caller writes on it goes to the panel.
 */
@Component({
  selector: "[kuiSheetContent]",
  imports: [
    KeepSlot,
    SheetCornerClose,
    SheetPopupSlot,
    UiDialogBackdrop,
    UiDialogContent,
  ],
  providers: [provideSxPart()],
  host: { style: "display: contents" },
  template: `
    <ng-template uiDialogBackdrop>
      <div kuiSlot="sheet-overlay" [class]="overlay"></div>
    </ng-template>
    <ng-template uiDialogContent [container]="container">
      <div
        kuiSheetPopupSlot
        [attr.data-sidebar]="popupSidebar()"
        [attr.data-mobile]="popupMobile()"
        [attr.data-side]="side()"
        [attr.dir]="host.getAttribute('dir')"
        [class]="part().class"
        [style]="part().style"
      >
        <ng-content />
        @if (showCloseButton()) {
          <button
            kuiSheetCornerClose
            [label]="closeLabel() ?? labels().close"
          ></button>
        }
      </div>
    </ng-template>
  `,
})
class SheetContent {
  readonly side = input<"top" | "right" | "bottom" | "left">("right")
  readonly showCloseButton = input(true, { transform: booleanAttribute })
  /** The close button's name, which a screen reader announces: "Close". */
  readonly closeLabel = input<string | undefined>()
  protected readonly labels = injectLabels("sheet")
  /**
   * The panel's slot and marks where a part draws the sheet as itself (the sidebar on a phone:
   * `popupSlot="sidebar"`): the content's own element draws nothing, so they go to the panel.
   */
  readonly popupSlot = input<string>()
  readonly popupSidebar = input<string>()
  readonly popupMobile = input<string>()
  readonly sx = input<SxInput>()
  protected readonly host =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement
  protected readonly container = popupContainer()
  protected readonly overlay = partSx(sheet.overlay, undefined).class
  protected readonly part = computed(() =>
    partSx([sheet.content, sheet.side[this.side()]], this.sx())
  )
}

@Directive({
  selector: "[kuiSheetHeader]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "sheet-header",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class SheetHeader {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(sheet.header, this.sx()))
}

@Directive({
  selector: "[kuiSheetFooter]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "sheet-footer",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class SheetFooter {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(sheet.footer, this.sx()))
}

/** Its title, which names the dialog. */
@Directive({
  selector: "h2[kuiSheetTitle]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogTitle],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class SheetTitle {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(sheet.title, this.sx()))

  constructor() {
    keepSlot("sheet-title")
  }
}

/** Its description, which describes the dialog. */
@Directive({
  selector: "p[kuiSheetDescription]",
  providers: [provideSxPart()],
  hostDirectives: [UiDialogDescription],
  host: { "[class]": "part().class", "[style]": "part().style" },
})
class SheetDescription {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(sheet.description, this.sx()))

  constructor() {
    keepSlot("sheet-description")
  }
}

export {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
}
