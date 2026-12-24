"use client"

import * as React from "react"

import { props as styleProps } from "@kirana-style/core"
import { Resizable } from "@kirana-ui/react/resizable"

import type { Sx } from "../../../lib/sx"
import { resizable } from "../../../styles/resizable.styles"

/** Each panel's share by its id, in hundredths of the group. */
type Layout = { [id: string]: number }

/** Whether a group is inside another group's panel. */
const NestedContext = React.createContext(false)

/**
 * Panels side by side, or one over the other with `orientation="vertical"`. `onLayoutChange` is
 * told each panel's share by its `id` as they are resized, and `defaultLayout` gives the shares
 * to begin with, by id. The group clips its panels, and a group inside another's panel shrinks
 * with it.
 */
function ResizablePanelGroup({
  onLayoutChange,
  sx,
  ...props
}: Omit<
  React.ComponentProps<typeof Resizable.Group>,
  "className" | "onLayoutChange"
> & {
  onLayoutChange?: ((layout: Layout) => void) | undefined
  sx?: Sx | undefined
}) {
  const nested = React.useContext(NestedContext)
  return (
    <NestedContext.Provider value>
      <Resizable.Group
        data-slot="resizable-panel-group"
        onLayoutChange={
          onLayoutChange ? (layout) => onLayoutChange({ ...layout }) : undefined
        }
        {...props}
        {...styleProps(
          resizable.group,
          resizable.groupKirana,
          nested && resizable.groupNestedKirana,
          sx
        )}
      />
    </NestedContext.Provider>
  )
}

/**
 * One panel. `defaultSize`, `minSize` and `maxSize` are shares of the group (`"25%"`) or lengths
 * (`"200px"`); `id` names it in the group's layout, and a panel given none has one made, so the
 * layout names every panel.
 */
function ResizablePanel({
  id,
  sx,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Resizable.Panel>, "className"> & {
  sx?: Sx | undefined
}) {
  const generated = React.useId()
  return (
    <Resizable.Panel
      data-slot="resizable-panel"
      id={id ?? generated}
      {...props}
      {...styleProps(resizable.panelKirana, sx)}
    >
      {/* The primitives' panel draws no box around what it holds: this one fills it and scrolls. */}
      <div sx={resizable.panelContentKirana}>{children}</div>
    </Resizable.Panel>
  )
}

function ResizableHandle({
  withHandle,
  sx,
  children,
  ...props
}: Omit<React.ComponentProps<typeof Resizable.Handle>, "className"> & {
  withHandle?: boolean | undefined
  sx?: Sx | undefined
}) {
  return (
    <Resizable.Handle
      data-slot="resizable-handle"
      {...props}
      {...styleProps(resizable.handle, resizable.handleKirana, sx)}
    >
      {children}
      {withHandle && <div sx={resizable.grip} />}
    </Resizable.Handle>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
export type { Layout }
