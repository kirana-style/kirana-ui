import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { Separator as SeparatorPrimitive } from "@kirana-ui/solid/separator"
import { separator } from "../../../styles/separator.styles"
import type { Sx } from "@kirana-style/core"
import { withDefaults } from "../../../lib/solid2/with-defaults"

function Separator(props: {
  orientation?: "horizontal" | "vertical" | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ orientation: "horizontal" } as const, props)
  const rest = omit(local, "orientation", "class", "sx")
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={local.orientation}
      {...rest}
      {...styleProps(local.class, separator, local.sx)}
    />
  )
}

export { Separator }
