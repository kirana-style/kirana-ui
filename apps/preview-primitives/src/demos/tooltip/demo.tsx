import { Tooltip } from "@kirana-ui/react/tooltip"

import type { Styles } from "../../styled.ts"

export default function Demo({
  s,
}: {
  s: Styles<"trigger" | "popup" | "arrow">
}) {
  return (
    <Tooltip.Root delay={300}>
      <Tooltip.Trigger {...s.trigger}>Publish</Tooltip.Trigger>
      <Tooltip.Portal>
        {/* The arrow stands 7px past the edge: its tip is 3px off the trigger. */}
        <Tooltip.Positioner sideOffset={10}>
          <Tooltip.Popup {...s.popup}>
            Everyone with the link can read it
            <Tooltip.Arrow {...s.arrow} />
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
