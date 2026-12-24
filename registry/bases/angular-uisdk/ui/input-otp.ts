import {
  Component,
  Directive,
  booleanAttribute,
  computed,
  inject,
  input,
  numberAttribute,
  output,
  viewChild,
} from "@angular/core"
import type { ElementRef } from "@angular/core"
import { usePart, usePrimitive } from "@ui-sdk/angular/primitive"
import { otpInput } from "@ui-sdk/core/otp-input"
import type { OTPInputOptions } from "@ui-sdk/core/otp-input"
import { SxDirective, partSx, provideSxPart } from "@kirana-style/angular"
import type { SxInput } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { keepSlot } from "../../../lib/angular/uisdk-slot"
import { inputOtp } from "../../../styles/input-otp.styles"

/**
 * ui-sdk's `pattern` for each of upstream's `type`s. `text` takes any character, as upstream's
 * `input-otp` takes any without a `pattern`, where ui-sdk's code takes digits unless told.
 */
const PATTERN = {
  text: /./su,
  numeric: "digits",
  alphabetic: "letters",
  alphanumeric: "alphanumeric",
} as const satisfies Record<string, OTPInputOptions["pattern"]>

/** The code's one input, ui-sdk's `control`: the code, its focus and what the form submits. */
@Directive({ selector: "input[kuiInputOTPControl]" })
class InputOTPControl {
  constructor() {
    usePart(inject(InputOTP).handle, "control")
  }
}

/**
 * A one-time code: `<div kuiInputOTP [maxLength]="6" [(value)]="code">` around its groups and
 * slots, on ui-sdk's code input (`otpInput`): one input laid over the slots, unseen, takes the
 * typing, pasting and autofill, and the slots show its characters, the one at the cursor
 * `data-active` with a caret while empty. ui-sdk's Angular root is a component drawing its own
 * input, which a part of the registry's cannot take as a host directive, so this element is the
 * root through ui-sdk's custom parts (`usePrimitive`, `usePart`), drawing the input itself.
 * Its `maxLength`, `[(value)]`, `defaultValue`, `disabled`, `required` and `name` are ui-sdk's,
 * `id` is the input's, `complete` is told the code once it fills every slot (ui-sdk's
 * `onValueCommit`), and `type` is ui-sdk's `pattern`: any character (`text`, the default),
 * `numeric` (`digits`), `alphabetic` (`letters`) or `alphanumeric`. `containerSx` styles this
 * element, `sx` the input, which takes `aria-invalid`. This element is `input-otp`, as Vue's
 * ui-sdk part names its root; the input keeps ui-sdk's own slot (`otp-input-control`) and the
 * style ui-sdk gives it to lie over the slots unseen.
 */
@Component({
  selector: "div[kuiInputOTP]",
  imports: [InputOTPControl],
  providers: [provideSxPart()],
  host: {
    // The input takes these: Angular leaves the caller's static attributes on this element too.
    "[attr.id]": "null",
    "[attr.name]": "null",
    "[attr.type]": "null",
    "[attr.required]": "null",
    "[attr.disabled]": "null",
    "[attr.value]": "null",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `
    <ng-content />
    <input
      #field
      kuiInputOTPControl
      [attr.id]="id() ?? null"
      [attr.aria-invalid]="ariaInvalid() ?? null"
      [class]="inputPart().class"
      [style]="inputPart().style"
    />
  `,
})
class InputOTP {
  readonly maxLength = input.required({ transform: numberAttribute })
  readonly value = input<string>()
  readonly defaultValue = input<string>()
  readonly disabled = input(false, { transform: booleanAttribute })
  readonly required = input(false, { transform: booleanAttribute })
  readonly name = input<string>()
  readonly id = input<string>()
  readonly type = input<keyof typeof PATTERN>("text")
  readonly ariaInvalid = input<string | boolean | undefined>(undefined, {
    alias: "aria-invalid",
  })
  readonly containerSx = input<SxInput>()
  readonly sx = input<SxInput>()
  readonly valueChange = output<string>()
  readonly complete = output<string>()

  readonly handle = usePrimitive(otpInput, () => {
    const current = this.value()
    const initial = this.defaultValue()
    const name = this.name()
    return {
      ...(current === undefined ? {} : { value: current }),
      ...(initial === undefined ? {} : { defaultValue: initial }),
      onValueChange: (value, details) => {
        if (!details.canceled) this.valueChange.emit(value)
      },
      onValueCommit: (value) => this.complete.emit(value),
      maxLength: this.maxLength(),
      pattern: PATTERN[this.type()],
      disabled: this.disabled(),
      required: this.required(),
      ...(name === undefined ? {} : { name }),
    }
  })

  protected readonly part = computed(() =>
    partSx([inputOtp.container, inputOtp.containerUisdk], this.containerSx())
  )
  protected readonly inputPart = computed(() => partSx(undefined, this.sx()))
  private readonly field =
    viewChild.required<ElementRef<HTMLInputElement>>("field")

  constructor() {
    usePart(this.handle, "root")
    keepSlot("input-otp")
  }

  /** Focus the code's input. */
  focusInput() {
    this.field().nativeElement.focus()
  }
}

/** A run of slots drawn as one box. */
@Directive({
  selector: "[kuiInputOTPGroup]",
  providers: [provideSxPart()],
  host: {
    "data-slot": "input-otp-group",
    "[class]": "part().class",
    "[style]": "part().style",
  },
})
class InputOTPGroup {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() => partSx(inputOtp.group, this.sx()))
}

/**
 * One character's slot: `<div kuiInputOTPSlot [index]="0">`, ui-sdk's `slot`, which marks itself
 * `data-active` and `data-fake-caret`: it draws its character, then the caret while it is the
 * active, empty one.
 */
@Component({
  selector: "[kuiInputOTPSlot]",
  imports: [SxDirective],
  providers: [provideSxPart()],
  host: { "[class]": "part().class", "[style]": "part().style" },
  template: `{{ slot().char }}
    @if (slot().hasFakeCaret) {
      <div [sx]="caret"><div [sx]="caretLine"></div></div>
    }`,
})
class InputOTPSlot {
  readonly index = input.required({ transform: numberAttribute })
  readonly sx = input<SxInput>()
  protected readonly slot = usePart(inject(InputOTP).handle, "slot", () => ({
    index: this.index(),
    id: String(this.index()),
  })).state
  protected readonly caret = inputOtp.caret
  protected readonly caretLine = inputOtp.caretLine
  protected readonly part = computed(() => partSx(inputOtp.slot, this.sx()))

  constructor() {
    keepSlot("input-otp-slot")
  }
}

/** The dash between groups. */
@Component({
  selector: "[kuiInputOTPSeparator]",
  imports: [IconPlaceholder],
  providers: [provideSxPart()],
  host: {
    "data-slot": "input-otp-separator",
    role: "separator",
    "[class]": "part().class",
    "[style]": "part().style",
  },
  template: `<svg
    iconPlaceholder
    lucide="MinusIcon"
    tabler="IconMinus"
    hugeicons="MinusSignIcon"
    phosphor="MinusIcon"
    remixicon="RiSubtractLine"
  ></svg>`,
})
class InputOTPSeparator {
  readonly sx = input<SxInput>()
  protected readonly part = computed(() =>
    partSx(inputOtp.separator, this.sx())
  )
}

export { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot }
