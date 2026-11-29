import { For, createSignal, Match, Switch as Choose } from "solid-js"
import { css, props as styleProps } from "@kirana-style/core"
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar"
import { Button } from "../ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu"
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "../ui/item"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "../ui/sidebar"
import { IconPlaceholder } from "../ui/icon-placeholder"
import { radius, theme } from "../../../core/tokens"
import {
  breakpoint,
  duration,
  easing,
  fontSize,
  fontWeight,
  leading,
  lineHeight,
  space,
} from "../../../core/scales"
import { OPEN, collapsibleScope } from "../../../styles/collapsible.styles"
import { COLLAPSED, WRAPPER_COLLAPSED } from "../../../styles/sidebar.styles"

export default function SidebarIconExample() {
  const styles = {
    sidebarMenuButton: css({
      backgroundColor: { "[data-open]": theme.sidebarAccent },
      color: { "[data-open]": theme.sidebarAccentForeground },
    }),
    button: css({
      width: { "*": null, base: space[8] },
      height: { "*": null, base: space[8] },
    }),
    div: css({
      display: "grid",
      flex: "1 1 0%",
      textAlign: "left",
      fontSize: fontSize.sm,
      lineHeight: leading.tight,
    }),
    span: css({
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontWeight: fontWeight.medium,
    }),
    span2: css({
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
    }),
    iconPlaceholder: css({
      marginLeft: "auto",
      transitionDuration: duration[100],
      transitionProperty: "transform, translate, scale, rotate",
      transitionTimingFunction: easing.inOut,
      rotate: { [OPEN.uisdk]: "90deg" },
    }),
    sidebarGroup: css({
      display: { [COLLAPSED]: "none" },
    }),
    sidebarMenuButton2: css({
      backgroundColor: { "[data-open]": theme.sidebarAccent },
      color: { "[data-open]": theme.sidebarAccentForeground },
    }),
    avatarFallback: css({
      borderRadius: { "*": null, base: radius.lg },
    }),
    div2: css({
      display: "grid",
      flex: "1 1 0%",
      textAlign: "left",
      fontSize: fontSize.sm,
      lineHeight: leading.tight,
    }),
    span3: css({
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontWeight: fontWeight.medium,
    }),
    span4: css({
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
    }),
    header: css({
      display: "flex",
      height: { base: space[16], [WRAPPER_COLLAPSED]: space[12] },
      flexShrink: "0",
      alignItems: "center",
      gap: space[2],
      borderBottomWidth: "1px",
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderBottomColor: theme.border,
      transitionProperty: "width,height",
      transitionDuration: "0.15s",
      transitionTimingFunction: "linear",
    }),
    div3: css({
      display: "flex",
      alignItems: "center",
      gap: space[2],
      paddingInline: space[4],
    }),
    sidebarTrigger: css({
      marginLeft: { "*": null, base: `calc(${space[1]} * -1)` },
    }),
    div4: css({
      display: "flex",
      flex: "1 1 0%",
      flexDirection: "column",
      gap: space[4],
      padding: space[4],
      paddingTop: space["0"],
    }),
    div5: css({
      display: "grid",
      gridAutoRows: "min-content",
      gap: space[4],
      gridTemplateColumns: { [breakpoint.md]: "repeat(3, minmax(0, 1fr))" },
    }),
    div6: css({
      aspectRatio: "16 / 9",
      borderRadius: radius.xl,
      backgroundColor: `color-mix(in oklab, ${theme.muted} 50%, transparent)`,
    }),
    div7: css({
      aspectRatio: "16 / 9",
      borderRadius: radius.xl,
      backgroundColor: `color-mix(in oklab, ${theme.muted} 50%, transparent)`,
    }),
    div8: css({
      aspectRatio: "16 / 9",
      borderRadius: radius.xl,
      backgroundColor: `color-mix(in oklab, ${theme.muted} 50%, transparent)`,
    }),
    div9: css({
      minHeight: { base: "100vh", [breakpoint.md]: "min-content" },
      flex: "1 1 0%",
      borderRadius: radius.xl,
      backgroundColor: `color-mix(in oklab, ${theme.muted} 50%, transparent)`,
    }),
  }

  const data = {
    user: {
      name: "kirana",
      email: "m@example.com",
      avatar: "/avatars/kirana.png",
    },
    teams: [
      {
        name: "Acme Inc",
        plan: "Enterprise",
      },
      {
        name: "Acme Corp.",
        plan: "Startup",
      },
      {
        name: "Evil Corp.",
        plan: "Free",
      },
    ],
    navMain: [
      {
        title: "Playground",
        url: "#",
        icon: {
          lucide: "TerminalSquareIcon",
          tabler: "IconTerminal2",
          hugeicons: "ComputerTerminalIcon",
          phosphor: "TerminalIcon",
          remixicon: "RiTerminalBoxLine",
        },
        isActive: true,
        items: [
          {
            title: "History",
            url: "#",
          },
          {
            title: "Starred",
            url: "#",
          },
          {
            title: "Settings",
            url: "#",
          },
        ],
      },
      {
        title: "Models",
        url: "#",
        icon: {
          lucide: "BotIcon",
          tabler: "IconRobot",
          hugeicons: "RoboticIcon",
          phosphor: "RobotIcon",
          remixicon: "RiRobotLine",
        },
        items: [
          {
            title: "Genesis",
            url: "#",
          },
          {
            title: "Explorer",
            url: "#",
          },
          {
            title: "Quantum",
            url: "#",
          },
        ],
      },
      {
        title: "Documentation",
        url: "#",
        icon: {
          lucide: "BookOpen",
          tabler: "IconBook",
          hugeicons: "BookOpen02Icon",
          phosphor: "BookOpenIcon",
          remixicon: "RiBookOpenLine",
        },
        items: [
          {
            title: "Introduction",
            url: "#",
          },
          {
            title: "Get Started",
            url: "#",
          },
          {
            title: "Tutorials",
            url: "#",
          },
          {
            title: "Changelog",
            url: "#",
          },
        ],
      },
      {
        title: "Settings",
        url: "#",
        icon: {
          lucide: "Settings2Icon",
          tabler: "IconSettings",
          hugeicons: "Settings05Icon",
          phosphor: "GearIcon",
          remixicon: "RiSettingsLine",
        },
        items: [
          {
            title: "General",
            url: "#",
          },
          {
            title: "Team",
            url: "#",
          },
          {
            title: "Billing",
            url: "#",
          },
          {
            title: "Limits",
            url: "#",
          },
        ],
      },
    ],
    projects: [
      {
        name: "Design Engineering",
        url: "#",
        icon: {
          lucide: "FrameIcon",
          tabler: "IconFrame",
          hugeicons: "CropIcon",
          phosphor: "CropIcon",
          remixicon: "RiCropLine",
        },
      },
      {
        name: "Sales & Marketing",
        url: "#",
        icon: {
          lucide: "PieChartIcon",
          tabler: "IconChartPie",
          hugeicons: "PieChartIcon",
          phosphor: "ChartPieIcon",
          remixicon: "RiPieChartLine",
        },
      },
      {
        name: "Travel",
        url: "#",
        icon: {
          lucide: "MapIcon",
          tabler: "IconMap",
          hugeicons: "MapsIcon",
          phosphor: "MapTrifoldIcon",
          remixicon: "RiMapLine",
        },
      },
    ],
  }
  const [activeTeam, setActiveTeam] = createSignal(data.teams[0])

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  asChild={(props) => (
                    <SidebarMenuButton
                      {...props()}
                      size="lg"
                      sx={styles.sidebarMenuButton}
                    >
                      <Button
                        size="icon-sm"
                        sx={styles.button}
                        asChild={(innerProps) => (
                          <span {...innerProps()}>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 256 256"
                            >
                              <rect width="256" height="256" fill="none" />
                              <line
                                x1="208"
                                y1="128"
                                x2="128"
                                y2="208"
                                fill="none"
                                stroke="currentColor"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="32"
                              />
                              <line
                                x1="192"
                                y1="40"
                                x2="40"
                                y2="192"
                                fill="none"
                                stroke="currentColor"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="32"
                              />
                            </svg>
                          </span>
                        )}
                      />
                      <div sx={styles.div}>
                        <span sx={styles.span}>{activeTeam().name}</span>
                        <span sx={styles.span2}>{activeTeam().plan}</span>
                      </div>
                      <IconPlaceholder
                        lucide="ChevronsUpDownIcon"
                        tabler="IconSelector"
                        hugeicons="UnfoldMoreIcon"
                        phosphor="CaretUpDownIcon"
                        remixicon="RiArrowUpDownLine"
                      />
                    </SidebarMenuButton>
                  )}
                />
                <DropdownMenuContent>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Teams</DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuGroup>
                    <For each={data.teams}>
                      {(team) => (
                        <DropdownMenuItem onClick={() => setActiveTeam(team)}>
                          {team.name}
                        </DropdownMenuItem>
                      )}
                    </For>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              <For each={data.navMain}>
                {(item) => (
                  <Collapsible
                    defaultOpen={item.isActive}
                    sx={collapsibleScope.anchor}
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger
                        asChild={(props) => (
                          <SidebarMenuButton {...props()} tooltip={item.title}>
                            <Choose>
                              <Match
                                when={item.icon.lucide === "TerminalSquareIcon"}
                              >
                                <IconPlaceholder
                                  lucide="TerminalSquareIcon"
                                  tabler="IconTerminal2"
                                  hugeicons="ComputerTerminalIcon"
                                  phosphor="TerminalIcon"
                                  remixicon="RiTerminalBoxLine"
                                />
                              </Match>
                              <Match when={item.icon.lucide === "BotIcon"}>
                                <IconPlaceholder
                                  lucide="BotIcon"
                                  tabler="IconRobot"
                                  hugeicons="RoboticIcon"
                                  phosphor="RobotIcon"
                                  remixicon="RiRobotLine"
                                />
                              </Match>
                              <Match when={item.icon.lucide === "BookOpen"}>
                                <IconPlaceholder
                                  lucide="BookOpen"
                                  tabler="IconBook"
                                  hugeicons="BookOpen02Icon"
                                  phosphor="BookOpenIcon"
                                  remixicon="RiBookOpenLine"
                                />
                              </Match>
                              <Match
                                when={item.icon.lucide === "Settings2Icon"}
                              >
                                <IconPlaceholder
                                  lucide="Settings2Icon"
                                  tabler="IconSettings"
                                  hugeicons="Settings05Icon"
                                  phosphor="GearIcon"
                                  remixicon="RiSettingsLine"
                                />
                              </Match>
                            </Choose>
                            <span>{item.title}</span>
                            <IconPlaceholder
                              lucide="ChevronRightIcon"
                              tabler="IconChevronRight"
                              hugeicons="ArrowRight01Icon"
                              phosphor="CaretRightIcon"
                              remixicon="RiArrowRightSLine"
                              {...styleProps(styles.iconPlaceholder)}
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
                                  asChild={(props) => (
                                    <a {...props()} href={subItem.url}>
                                      {subItem.title}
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
          <SidebarGroup sx={styles.sidebarGroup}>
            <SidebarGroupLabel>Projects</SidebarGroupLabel>
            <SidebarMenu>
              <For each={data.projects}>
                {(item) => (
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild={(props) => (
                        <a {...props()} href={item.url}>
                          <Choose>
                            <Match when={item.icon.lucide === "FrameIcon"}>
                              <IconPlaceholder
                                lucide="FrameIcon"
                                tabler="IconFrame"
                                hugeicons="CropIcon"
                                phosphor="CropIcon"
                                remixicon="RiCropLine"
                              />
                            </Match>
                            <Match when={item.icon.lucide === "PieChartIcon"}>
                              <IconPlaceholder
                                lucide="PieChartIcon"
                                tabler="IconChartPie"
                                hugeicons="PieChartIcon"
                                phosphor="ChartPieIcon"
                                remixicon="RiPieChartLine"
                              />
                            </Match>
                            <Match when={item.icon.lucide === "MapIcon"}>
                              <IconPlaceholder
                                lucide="MapIcon"
                                tabler="IconMap"
                                hugeicons="MapsIcon"
                                phosphor="MapTrifoldIcon"
                                remixicon="RiMapLine"
                              />
                            </Match>
                          </Choose>{" "}
                          {item.name}
                        </a>
                      )}
                    />
                  </SidebarMenuItem>
                )}
              </For>
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger
                  asChild={(props) => (
                    <SidebarMenuButton
                      {...props()}
                      size="lg"
                      sx={styles.sidebarMenuButton2}
                    >
                      <Avatar>
                        <AvatarImage
                          src={data.user.avatar}
                          alt={data.user.name}
                        />
                        <AvatarFallback sx={styles.avatarFallback}>
                          CN
                        </AvatarFallback>
                      </Avatar>
                      <div sx={styles.div2}>
                        <span sx={styles.span3}>{data.user.name}</span>
                        <span sx={styles.span4}>{data.user.email}</span>
                      </div>
                      <IconPlaceholder
                        lucide="ChevronsUpDownIcon"
                        tabler="IconSelector"
                        hugeicons="UnfoldMoreIcon"
                        phosphor="CaretUpDownIcon"
                        remixicon="RiArrowUpDownLine"
                      />
                    </SidebarMenuButton>
                  )}
                />
                <DropdownMenuContent>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>
                      <Item size="xs">
                        <ItemMedia>
                          <Avatar>
                            <AvatarImage
                              src={data.user.avatar}
                              alt={data.user.name}
                            />
                            <AvatarFallback>CN</AvatarFallback>
                          </Avatar>
                        </ItemMedia>
                        <ItemContent>
                          <ItemTitle>{data.user.name}</ItemTitle>
                          <ItemDescription>{data.user.email}</ItemDescription>
                        </ItemContent>
                      </Item>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem>Account</DropdownMenuItem>
                    <DropdownMenuItem>Billing</DropdownMenuItem>
                    <DropdownMenuItem>Settings</DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem>Log out</DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header sx={styles.header}>
          <div sx={styles.div3}>
            <SidebarTrigger sx={styles.sidebarTrigger} />
          </div>
        </header>
        <div sx={styles.div4}>
          <div sx={styles.div5}>
            <div sx={styles.div6} />
            <div sx={styles.div7} />
            <div sx={styles.div8} />
          </div>
          <div sx={styles.div9} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
