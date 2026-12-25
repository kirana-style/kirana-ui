import { splitProps } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { spinner } from "../../../styles/spinner.styles"
import { IconPlaceholder } from "./icon-placeholder"
import { useLabels } from "../../../lib/solid/labels-provider"
import type { Sx } from "@kirana-style/core"

function Spinner(props: {
  /** The spinner's name, which a screen reader announces: "Loading". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["label", "class", "sx"])
  const labels = useLabels("spinner")
  return (
    <IconPlaceholder
      data-slot="spinner"
      lucide="Loader2Icon"
      tabler="IconLoader"
      hugeicons="Loading03Icon"
      phosphor="SpinnerIcon"
      remixicon="RiLoaderLine"
      role="status"
      aria-label={local.label ?? labels().label}
      {...rest}
      {...styleProps(local.class, spinner, local.sx)}
    />
  )
}

export { Spinner }
