"use client"

import * as React from "react"

import { props as styleProps } from "@kirana-style/core"
import { Resizable } from "@kirana-ui/react/resizable"

import type { Sx } from "../../../lib/sx"
import { resizable } from "../../../styles/resizable.styles"

/** A share of the group: `"25%"`, or `"25"`, in hundredths of it. */
type Size = `${number}%` | `${number}`

/** Each panel's share by its id, in hundredths of the group. */
type Layout = { [id: string]: number }

/** What a group hands its panels: where each one is listed, in the page's order. */
type GroupContextValue = {
  register: (id: string) => () => void
  defaultLayout: Layout | undefined
}

const GroupContext = React.createContext<GroupContextValue | null>(null)

const share = (size: Size | undefined) =>
  size === undefined ? undefined : Number.parseFloat(size)

/**
 * Panels side by side, or one over the other with `orientation="vertical"`. `onLayoutChange` is
 * told each panel's share by its `id` as they are resized, and `defaultLayout` gives the shares
 * to begin with, by id. The group clips its panels, and a group inside another's panel shrinks
 * with it.
 */
function ResizablePanelGroup({
  defaultLayout,
  onLayoutChange,
  onSizesChange,
  sx,
  ...props
}: Omit<React.ComponentProps<typeof Resizable.Group>, "className"> & {
  defaultLayout?: Layout
  onLayoutChange?: (layout: Layout) => void
  sx?: Sx
}) {
  const nested = React.useContext(GroupContext) !== null
  const panels = React.useRef<string[]>([])
  const context = React.useMemo<GroupContextValue>(
    () => ({
      register(id) {
        panels.current.push(id)
        return () => {
          panels.current = panels.current.filter((panel) => panel !== id)
        }
      },
      defaultLayout,
    }),
    [defaultLayout]
  )
  return (
    <GroupContext.Provider value={context}>
      <Resizable.Group
        data-slot="resizable-panel-group"
        onSizesChange={(sizes, details) => {
          onSizesChange?.(sizes, details)
          // Each share by the id of its panel, which the panels list in the page's order.
          onLayoutChange?.(
            Object.fromEntries(
              panels.current.map((id, index) => [id, sizes[index] ?? 0])
            )
          )
        }}
        {...props}
        {...styleProps(
          resizable.group,
          resizable.groupKirana,
          nested && resizable.groupNestedKirana,
          sx
        )}
      />
    </GroupContext.Provider>
  )
}

/**
 * One panel. `defaultSize`, `minSize` and `maxSize` are shares of the group (`"25%"`); `id` names
 * it in the group's layout.
 */
function ResizablePanel({
  id,
  defaultSize,
  minSize,
  maxSize,
  sx,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof Resizable.Panel>,
  "className" | "id" | "defaultSize" | "minSize" | "maxSize"
> & {
  id?: string
  defaultSize?: Size
  minSize?: Size
  maxSize?: Size
  sx?: Sx
}) {
  const context = React.useContext(GroupContext)
  const generated = React.useId()
  const own = id ?? generated
  React.useLayoutEffect(() => context?.register(own), [context, own])
  return (
    <Resizable.Panel
      data-slot="resizable-panel"
      defaultSize={context?.defaultLayout?.[own] ?? share(defaultSize)}
      minSize={share(minSize)}
      maxSize={share(maxSize)}
      {...props}
      {...styleProps(resizable.panelKirana, sx)}
    >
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
  withHandle?: boolean
  sx?: Sx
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
