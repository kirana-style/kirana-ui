import { For, Show, omit, Match, Switch as Choose } from "solid-js"
import { css, props as styleProps } from "@kirana-style/core"
import { IconPlaceholder } from "../../ui/icon-placeholder"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../ui/collapsible"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "../../ui/sidebar"
import { duration, easing } from "../../../../core/scales"
import { OPEN, collapsibleScope } from "../../../../styles/collapsible.styles"
import type { Sx } from "@kirana-style/core"

export function NavMain(props: {
  items: {
    title: string
    url: string
    icon?:
      | {
          lucide: string
          tabler: string
          hugeicons: string
          phosphor: string
          remixicon: string
        }
      | undefined
    isActive?: boolean | undefined
    items?:
      | {
          title: string
          url: string
        }[]
      | undefined
  }[]
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "items", "class", "sx")
  const styles = {
    navMainIconPlaceholder: css({
      marginLeft: "auto",
      transitionDuration: duration[200],
      transitionProperty: "transform, translate, scale, rotate",
      transitionTimingFunction: easing.inOut,
      rotate: { [OPEN.uisdk]: "90deg" },
    }),
  }

  return (
    <SidebarGroup {...rest} class={local.class} sx={[local.sx]}>
      <SidebarGroupLabel>Platform</SidebarGroupLabel>
      <SidebarMenu>
        <For each={local.items}>
          {(item) => (
            <Collapsible
              defaultOpen={item.isActive}
              sx={collapsibleScope.anchor}
            >
              <SidebarMenuItem>
                <CollapsibleTrigger
                  asChild={(childProps) => (
                    <SidebarMenuButton {...childProps()} tooltip={item.title}>
                      <Show when={item.icon}>
                        {(icon) => (
                          <Choose>
                            <Match
                              when={icon().lucide === "TerminalSquareIcon"}
                            >
                              <IconPlaceholder
                                lucide="TerminalSquareIcon"
                                tabler="IconTerminal2"
                                hugeicons="ComputerTerminalIcon"
                                phosphor="TerminalIcon"
                                remixicon="RiTerminalBoxLine"
                              />
                            </Match>
                            <Match when={icon().lucide === "BotIcon"}>
                              <IconPlaceholder
                                lucide="BotIcon"
                                tabler="IconRobot"
                                hugeicons="RoboticIcon"
                                phosphor="RobotIcon"
                                remixicon="RiRobotLine"
                              />
                            </Match>
                            <Match when={icon().lucide === "BookOpenIcon"}>
                              <IconPlaceholder
                                lucide="BookOpenIcon"
                                tabler="IconBook"
                                hugeicons="BookOpen02Icon"
                                phosphor="BookOpenIcon"
                                remixicon="RiBookOpenLine"
                              />
                            </Match>
                            <Match when={icon().lucide === "Settings2Icon"}>
                              <IconPlaceholder
                                lucide="Settings2Icon"
                                tabler="IconSettings"
                                hugeicons="Settings05Icon"
                                phosphor="GearIcon"
                                remixicon="RiSettingsLine"
                              />
                            </Match>
                          </Choose>
                        )}
                      </Show>
                      <span>{item.title}</span>
                      <IconPlaceholder
                        lucide="ChevronRightIcon"
                        tabler="IconChevronRight"
                        hugeicons="ArrowRight01Icon"
                        phosphor="CaretRightIcon"
                        remixicon="RiArrowRightSLine"
                        {...styleProps(styles.navMainIconPlaceholder)}
                      />
                    </SidebarMenuButton>
                  )}
                />
                <CollapsibleContent>
                  <SidebarMenuSub>
                    <For each={item.items}>
                      {(subItem) => (
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton
                            asChild={(childProps) => (
                              <a {...childProps()} href={subItem.url}>
                                <span>{subItem.title}</span>
                              </a>
                            )}
                          />
                        </SidebarMenuSubItem>
                      )}
                    </For>
                  </SidebarMenuSub>
                </CollapsibleContent>
              </SidebarMenuItem>
            </Collapsible>
          )}
        </For>
      </SidebarMenu>
    </SidebarGroup>
  )
}
