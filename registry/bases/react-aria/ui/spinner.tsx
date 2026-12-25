"use client"

import { props as styleProps } from "@kirana-style/core"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import { useLabels } from "../../../lib/labels-provider"
import type { Sx } from "../../../lib/sx"
import { spinner } from "../../../styles/spinner.styles"

function Spinner({
  sx,
  label,
  ...props
}: Omit<React.ComponentProps<"svg">, "className"> & {
  sx?: Sx | undefined
  /** The spinner's name, which a screen reader announces: "Loading". */
  label?: string | undefined
}) {
  const labels = useLabels("spinner")
  return (
    <IconPlaceholder
      lucide="Loader2Icon"
      tabler="IconLoader"
      hugeicons="Loading03Icon"
      phosphor="SpinnerIcon"
      remixicon="RiLoaderLine"
      data-slot="spinner"
      role="status"
      aria-label={label ?? labels.label}
      {...props}
      {...styleProps(spinner, sx)}
    />
  )
}

export { Spinner }
