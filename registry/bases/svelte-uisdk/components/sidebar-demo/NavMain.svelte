<script lang="ts">
  import type { Sx } from "@kirana-style/core"
  import type { ClassValue } from "svelte/elements"

  import IconPlaceholder from "../../../../icons/IconPlaceholder.svelte"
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
  import { css } from "@kirana-style/core"
  import { duration, easing } from "../../../../core/scales"
  import { collapsibleScope, OPEN } from "../../../../styles/collapsible.styles"

  let {
    items,
    class: className,
    ...rest
  }: {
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
    class?: ClassValue | null | undefined
    [attribute: string]: unknown
  } = $props()

  const styles = {
    navMainIconPlaceholder: css({
      marginLeft: "auto",
      transitionDuration: duration[200],
      transitionProperty: "transform, translate, scale, rotate",
      transitionTimingFunction: easing.inOut,
      rotate: { [OPEN.uisdk]: "90deg" },
    }),
  }
</script>

<SidebarGroup {...rest} sx={className as Sx}>
  <SidebarGroupLabel>Platform</SidebarGroupLabel>
  <SidebarMenu>
    {#each items as item (item.title)}
      <Collapsible defaultOpen={item.isActive} sx={collapsibleScope.anchor}>
        <SidebarMenuItem>
          <CollapsibleTrigger>
            {#snippet asChild(props)}
              <SidebarMenuButton {...props()} tooltip={item.title}>
                {#if item.icon}
                  {#if item.icon.lucide === "TerminalSquareIcon"}
                    <IconPlaceholder
                      lucide="TerminalSquareIcon"
                      tabler="IconTerminal2"
                      hugeicons="ComputerTerminalIcon"
                      phosphor="TerminalIcon"
                      remixicon="RiTerminalBoxLine"
                    />
                  {:else if item.icon.lucide === "BotIcon"}
                    <IconPlaceholder
                      lucide="BotIcon"
                      tabler="IconRobot"
                      hugeicons="RoboticIcon"
                      phosphor="RobotIcon"
                      remixicon="RiRobotLine"
                    />
                  {:else if item.icon.lucide === "BookOpenIcon"}
                    <IconPlaceholder
                      lucide="BookOpenIcon"
                      tabler="IconBook"
                      hugeicons="BookOpen02Icon"
                      phosphor="BookOpenIcon"
                      remixicon="RiBookOpenLine"
                    />
                  {:else if item.icon.lucide === "Settings2Icon"}
                    <IconPlaceholder
                      lucide="Settings2Icon"
                      tabler="IconSettings"
                      hugeicons="Settings05Icon"
                      phosphor="GearIcon"
                      remixicon="RiSettingsLine"
                    />
                  {/if}
                {/if}
                <span>
                  {item.title}
                </span>
                <IconPlaceholder
                  lucide="ChevronRightIcon"
                  tabler="IconChevronRight"
                  hugeicons="ArrowRight01Icon"
                  phosphor="CaretRightIcon"
                  remixicon="RiArrowRightSLine"
                  sx={styles.navMainIconPlaceholder}
                />
              </SidebarMenuButton>
            {/snippet}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {#each item.items as subItem (subItem.title)}
                <SidebarMenuSubItem>
                  <SidebarMenuSubButton>
                    {#snippet asChild(props)}
                      <a {...props()} href={subItem.url}>
                        <span>
                          {subItem.title}
                        </span>
                      </a>
                    {/snippet}
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              {/each}
            </SidebarMenuSub>
          </CollapsibleContent>
        </SidebarMenuItem>
      </Collapsible>
    {/each}
  </SidebarMenu>
</SidebarGroup>
