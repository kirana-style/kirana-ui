"use client"

import * as React from "react"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import { useLabels } from "../../../lib/labels-provider"
import { useCopyToClipboard } from "../../../lib/use-copy-to-clipboard"
import { copyButton } from "../../../styles/copy-button.styles"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"

type CopyButtonProps = Omit<
  React.ComponentProps<typeof Button>,
  "value" | "onCopy" | "onError" | "children"
> & {
  /** Drawn beside the icon, naming the button. */
  children?: React.ReactNode | undefined
  /** The text written to the clipboard. */
  value: string
  /** How long it shows that it copied, in milliseconds; `0` keeps it shown. */
  timeout?: number | undefined
  /** Its name at rest, and what a screen reader hears once it has copied: "Copy", "Copied". */
  copyLabel?: string | undefined
  copiedLabel?: string | undefined
  /** Called with the value once it is on the clipboard. */
  onCopy?: ((value: string) => void) | undefined
  /** Called when the clipboard refuses the value; it then shows nothing. */
  onError?: (() => void) | undefined
}

/**
 * A Button that copies `value` when pressed and, for `timeout`, shows that it did: its copy icon
 * turns to a check, `data-copied` is written, and its name becomes `copiedLabel`. Without children
 * it is an icon button named by `copyLabel`; children are drawn beside the icon and name it.
 */
function CopyButton({
  value,
  timeout = 2000,
  copyLabel,
  copiedLabel,
  onCopy,
  onError,
  variant = "ghost",
  size = "icon-sm",
  sx,
  onClick,
  children,
  ...props
}: CopyButtonProps) {
  const labels = useLabels("copyButton")
  const { isCopied, copyToClipboard } = useCopyToClipboard({ timeout })
  const iconOnly = children === undefined || children === null

  return (
    <>
      <Button
        data-slot="copy-button"
        data-copied={isCopied || undefined}
        variant={variant}
        size={size}
        aria-label={
          iconOnly
            ? isCopied
              ? (copiedLabel ?? labels.copied)
              : (copyLabel ?? labels.copy)
            : undefined
        }
        sx={[copyButton.root, sx]}
        onClick={(event) => {
          onClick?.(event)
          void copyToClipboard(value).then((copied) =>
            copied ? onCopy?.(value) : onError?.()
          )
        }}
        {...props}
      >
        <span
          data-slot="copy-button-icon"
          data-icon={iconOnly ? undefined : "inline-start"}
          sx={copyButton.icon}
        >
          <IconPlaceholder
            lucide="CopyIcon"
            tabler="IconCopy"
            hugeicons="Copy01Icon"
            phosphor="CopyIcon"
            remixicon="RiFileCopyLine"
          />
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </span>
        {children}
      </Button>
      <span aria-live="polite" sx={visuallyHidden}>
        {isCopied ? (copiedLabel ?? labels.copied) : ""}
      </span>
    </>
  )
}

export { CopyButton }
export type { CopyButtonProps }
