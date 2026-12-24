import type { JSX } from "@solidjs/web"
import { Sidebar10Icon } from "./sidebar10-icon"
import { For, Show, omit } from "solid-js"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "../../../ui/sidebar"
import type { Sx } from "@kirana-style/core"

export function NavSecondary(props: {
  items: {
    title: string
    url: string
    icon: {
      lucide: string
      tabler: string
      hugeicons: string
      phosphor: string
      remixicon: string
    }
    badge?: JSX.Element | undefined
  }[]
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "items", "class", "sx")
  return (
    <SidebarGroup {...rest} class={local.class} sx={[local.sx]}>
      <SidebarGroupContent>
        <SidebarMenu>
          <For each={local.items}>
            {(item) => (
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild={(childProps) => (
                    <a {...childProps()} href={item.url}>
                      <Show when={item.icon}>
                        {(icon) => <Sidebar10Icon icon={icon()} />}
                      </Show>
                      <span>{item.title}</span>
                    </a>
                  )}
                />
                <Show when={item.badge}>
                  <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>
                </Show>
              </SidebarMenuItem>
            )}
          </For>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
