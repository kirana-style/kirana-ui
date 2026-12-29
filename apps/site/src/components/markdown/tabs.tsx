/** The docs registry's tabs of a page's sections, as this site's switch. */
import type { ComponentProps } from "react"

import { MarkdownTabs } from "@/components/docs/markdown-tabs"
import { switchLook } from "@/design/kit/switch"

export function SiteTabs(props: ComponentProps<typeof MarkdownTabs>) {
  return (
    <MarkdownTabs {...props} listSx={switchLook.list} tabSx={switchLook.tab} />
  )
}
