import * as React from "react"
import { mergeProps, useRender } from "@kirana-ui/react/use-render"
import type { PartComponentProps } from "@kirana-ui/react/runtime"
import { props as styleProps } from "@kirana-style/core"

import type { Sx } from "../../../lib/sx"
import { bubble } from "../../../styles/bubble.styles"

type Div = Omit<React.ComponentProps<"div">, "className"> & {
  sx?: Sx | undefined
}

type BubbleVariant =
  | "default"
  | "secondary"
  | "muted"
  | "tinted"
  | "outline"
  | "ghost"
  | "destructive"

function BubbleGroup({ sx, ...props }: Div) {
  return <div data-slot="bubble-group" {...props} sx={[bubble.group, sx]} />
}

function Bubble({
  variant = "default",
  align = "start",
  sx,
  ...props
}: Div & {
  variant?: BubbleVariant | undefined
  align?: "start" | "end" | undefined
}) {
  return (
    <div
      data-slot="bubble"
      data-variant={variant}
      data-align={align}
      {...props}
      sx={[bubble.root, sx]}
    />
  )
}

function BubbleContent({
  sx,
  render,
  ...props
}: Omit<PartComponentProps<"div">, "className"> & { sx?: Sx | undefined }) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps(styleProps(bubble.content, sx), props),
    render,
    state: { slot: "bubble-content" },
  })
}

function BubbleReactions({
  side = "bottom",
  align = "end",
  sx,
  ...props
}: Div & {
  align?: "start" | "end" | undefined
  side?: "top" | "bottom" | undefined
}) {
  return (
    <div
      data-slot="bubble-reactions"
      data-align={align}
      data-side={side}
      {...props}
      sx={[bubble.reactions, sx]}
    />
  )
}

export { BubbleGroup, Bubble, BubbleContent, BubbleReactions }
