import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { Element } from "../../../lib/solid2/element"
import { badge } from "../../../styles/badge.styles"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import type { AsChild } from "../../../lib/solid2/element"
import { withDefaults } from "../../../lib/solid2/with-defaults"

type BadgeVariants = NonNullable<Parameters<typeof badge>[0]>

function Badge(props: {
  variant?: BadgeVariants["variant"] | undefined
  asChild?: AsChild<"span"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ variant: "default" } as const, props)
  const rest = omit(local, "variant", "asChild", "class", "sx", "children")
  return (
    <Element
      as="span"
      data-slot="badge"
      data-variant={local.variant}
      {...rest}
      {...styleProps(local.class, badge({ variant: local.variant }), local.sx)}
      asChild={local.asChild}
    >
      {local.children}
    </Element>
  )
}

export { Badge }
export { badge as badgeVariants } from "../../../styles/badge.styles"
