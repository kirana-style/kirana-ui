"use client"

import * as React from "react"
import { props as styleProps } from "@kirana-style/core"
import { Otp } from "@kirana-ui/react/otp"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import type { Sx } from "../../../lib/sx"
import { inputOtp } from "../../../styles/input-otp.styles"

type El = Omit<React.ComponentProps<"div">, "className"> & {
  sx?: Sx | undefined
}

/**
 * A one-time code: one input the code is typed in, laid unseen over the cells, which draw it.
 * `maxLength` is how many characters it takes, `pattern` a regular expression one character must
 * match (any character but white space when left out), `onChange` and `onComplete` are told the
 * code. The input takes the other attributes (`id`, so a label names it, `dir`, `sx`), and
 * `containerSx` styles the box around the cells.
 */
function InputOTP({
  maxLength,
  value,
  defaultValue,
  onChange,
  onComplete,
  pattern,
  disabled,
  readOnly,
  required,
  name,
  form,
  sx,
  containerSx,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof Otp.Input>,
  | "className"
  | "value"
  | "defaultValue"
  | "onChange"
  | "pattern"
  | "maxLength"
  | "children"
> & {
  maxLength: number
  value?: string | undefined
  defaultValue?: string | undefined
  onChange?: ((value: string) => void) | undefined
  onComplete?: ((value: string) => void) | undefined
  pattern?: string | undefined
  sx?: Sx | undefined
  /** The container around the slots. */
  containerSx?: Sx | undefined
  children?: React.ReactNode | undefined
}) {
  // The container's height, which the input's font follows (`--root-height`), so its unseen
  // text spans the cells.
  const root = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState(0)
  React.useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new ResizeObserver(() => setHeight(element.offsetHeight))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const own = styleProps(
    inputOtp.container,
    inputOtp.containerKirana,
    containerSx
  )
  return (
    <Otp.Root
      ref={root}
      length={maxLength}
      // The digits' keyboard on a phone, and the pattern as the rule for each character.
      validationType="numeric"
      pattern={pattern ?? "\\S"}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onChange ? (next) => onChange(next) : undefined}
      onValueComplete={onComplete ? (next) => onComplete(next) : undefined}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      name={name}
      form={form}
      className={own.className}
      style={
        { ...own.style, "--root-height": `${height}px` } as React.CSSProperties
      }
    >
      {children}
      <Otp.Input
        data-slot="input-otp"
        spellCheck={false}
        {...props}
        {...styleProps(inputOtp.input, inputOtp.inputKirana, sx)}
      />
    </Otp.Root>
  )
}

function InputOTPGroup({ sx, ...props }: El) {
  return (
    <div data-slot="input-otp-group" {...props} sx={[inputOtp.group, sx]} />
  )
}

/** A cell: it shows its character, and the caret while it is the active, empty one. */
function InputOTPSlot({
  index,
  sx,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Otp.Slot>, "className"> & {
  sx?: Sx | undefined
}) {
  return (
    <Otp.Slot
      data-slot="input-otp-slot"
      index={index}
      {...props}
      {...styleProps(inputOtp.slot, sx)}
    >
      {children}
      <Otp.Caret {...styleProps(inputOtp.caret)}>
        <div sx={inputOtp.caretLine} />
      </Otp.Caret>
    </Otp.Slot>
  )
}

function InputOTPSeparator({ sx, ...props }: El) {
  return (
    <div
      data-slot="input-otp-separator"
      role="separator"
      {...props}
      sx={[inputOtp.separator, sx]}
    >
      <IconPlaceholder
        lucide="MinusIcon"
        tabler="IconMinus"
        hugeicons="MinusSignIcon"
        phosphor="MinusIcon"
        remixicon="RiSubtractLine"
      />
    </div>
  )
}

/** A pattern for digits alone, and one for digits and letters, as `pattern` takes them. */
const REGEXP_ONLY_DIGITS = "^\\d+$"
const REGEXP_ONLY_DIGITS_AND_CHARS = "^[a-zA-Z0-9]+$"

export {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
}
