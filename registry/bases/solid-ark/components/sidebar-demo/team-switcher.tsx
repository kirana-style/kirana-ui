import {
  For,
  Show,
  createSignal,
  splitProps,
  untrack,
  Match,
  Switch as Choose,
} from "solid-js"
import { css, props as styleProps } from "@kirana-style/core"
import { IconPlaceholder } from "../../ui/icon-placeholder"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "../../ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "../../ui/sidebar"
import { radius, theme } from "../../../../core/tokens"
import {
  fontSize,
  fontWeight,
  leading,
  lineHeight,
  space,
} from "../../../../core/scales"
import type { Sx } from "@kirana-style/core"

export function TeamSwitcher(props: {
  teams: {
    name: string
    logo: {
      lucide: string
      tabler: string
      hugeicons: string
      phosphor: string
      remixicon: string
    }
    plan: string
  }[]
  sx?: Sx | undefined
  class?: string | undefined
}) {
  const [local] = splitProps(props, ["teams", "sx", "class"])
  const styles = {
    teamSwitcherSidebarMenuButton: css({
      backgroundColor: { '[data-state="open"]': theme.sidebarAccent },
      color: { '[data-state="open"]': theme.sidebarAccentForeground },
    }),
    teamSwitcherDiv: css({
      display: "flex",
      aspectRatio: "1 / 1",
      width: space[8],
      height: space[8],
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radius.lg,
      backgroundColor: theme.sidebarPrimary,
      color: theme.sidebarPrimaryForeground,
    }),
    teamSwitcherDiv2: css({
      display: "grid",
      flex: "1 1 0%",
      textAlign: "left",
      fontSize: fontSize.sm,
      lineHeight: leading.tight,
    }),
    teamSwitcherSpan: css({
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontWeight: fontWeight.medium,
    }),
    teamSwitcherSpan2: css({
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontSize: fontSize.xs,
      lineHeight: lineHeight.xs,
    }),
    teamSwitcherIconPlaceholder: css({
      marginLeft: "auto",
    }),
    teamSwitcherDropdownMenuContent: css({
      width: { "*": null, base: "var(--radix-dropdown-menu-trigger-width)" },
      minWidth: { "*": null, base: space[56] },
      borderRadius: { "*": null, base: radius.lg },
    }),
    teamSwitcherDropdownMenuLabel: css({
      fontSize: { "*": null, base: fontSize.xs },
      lineHeight: lineHeight.xs,
      color: theme.mutedForeground,
    }),
    teamSwitcherDropdownMenuItem: css({
      gap: space[2],
      padding: space[2],
    }),
    teamSwitcherDiv3: css({
      display: "flex",
      width: space[6],
      height: space[6],
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radius.md,
      borderWidth: "1px",
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderColor: theme.border,
    }),
    teamSwitcherDropdownMenuItem2: css({
      gap: { "*": null, base: space[2] },
      padding: { "*": null, base: space[2] },
    }),
    teamSwitcherDiv4: css({
      display: "flex",
      width: space[6],
      height: space[6],
      alignItems: "center",
      justifyContent: "center",
      borderRadius: radius.md,
      borderWidth: "1px",
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderColor: theme.border,
      backgroundColor: "transparent",
    }),
    teamSwitcherIconPlaceholder2: css({
      width: space[4],
      height: space[4],
    }),
    teamSwitcherDiv5: css({
      fontWeight: fontWeight.medium,
      color: theme.mutedForeground,
    }),
  }

  const ctx = useSidebar()
  const [activeTeam, setActiveTeam] = createSignal(
    untrack(() => local.teams[0])
  )

  return (
    <Show when={!!activeTeam()}>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger
              asChild={(childProps) => (
                <SidebarMenuButton
                  {...childProps()}
                  size="lg"
                  sx={styles.teamSwitcherSidebarMenuButton}
                >
                  <div sx={styles.teamSwitcherDiv}>
                    <Show when={activeTeam().logo}>
                      <Choose>
                        <Match
                          when={
                            activeTeam().logo.lucide ===
                            "GalleryVerticalEndIcon"
                          }
                        >
                          <IconPlaceholder
                            lucide="GalleryVerticalEndIcon"
                            tabler="IconLayoutRows"
                            hugeicons="LayoutBottomIcon"
                            phosphor="RowsIcon"
                            remixicon="RiGalleryLine"
                          />
                        </Match>
                        <Match
                          when={
                            activeTeam().logo.lucide === "AudioWaveformIcon"
                          }
                        >
                          <IconPlaceholder
                            lucide="AudioWaveformIcon"
                            tabler="IconWaveSine"
                            hugeicons="AudioWave01Icon"
                            phosphor="WaveformIcon"
                            remixicon="RiPulseLine"
                          />
                        </Match>
                        <Match
                          when={activeTeam().logo.lucide === "CommandIcon"}
                        >
                          <IconPlaceholder
                            lucide="CommandIcon"
                            tabler="IconInnerShadowTop"
                            hugeicons="CommandIcon"
                            phosphor="CommandIcon"
                            remixicon="RiCommandLine"
                          />
                        </Match>
                      </Choose>
                    </Show>
                  </div>
                  <div sx={styles.teamSwitcherDiv2}>
                    <span sx={styles.teamSwitcherSpan}>
                      {activeTeam().name}
                    </span>
                    <span sx={styles.teamSwitcherSpan2}>
                      {activeTeam().plan}
                    </span>
                  </div>
                  <IconPlaceholder
                    lucide="ChevronsUpDownIcon"
                    tabler="IconSelector"
                    hugeicons="UnfoldMoreIcon"
                    phosphor="CaretUpDownIcon"
                    remixicon="RiArrowUpDownLine"
                    {...styleProps(styles.teamSwitcherIconPlaceholder)}
                  />
                </SidebarMenuButton>
              )}
            />
            <DropdownMenuContent
              sx={styles.teamSwitcherDropdownMenuContent}
              align="start"
              side={ctx.isMobile ? "bottom" : "right"}
              sideOffset={4}
            >
              <DropdownMenuGroup>
                <DropdownMenuLabel sx={styles.teamSwitcherDropdownMenuLabel}>
                  Teams
                </DropdownMenuLabel>
                <For each={local.teams}>
                  {(team, index) => (
                    <DropdownMenuItem
                      onClick={() => setActiveTeam(team)}
                      sx={styles.teamSwitcherDropdownMenuItem}
                    >
                      <div sx={styles.teamSwitcherDiv3}>
                        <Show when={team.logo}>
                          <Choose>
                            <Match
                              when={
                                team.logo.lucide === "GalleryVerticalEndIcon"
                              }
                            >
                              <IconPlaceholder
                                lucide="GalleryVerticalEndIcon"
                                tabler="IconLayoutRows"
                                hugeicons="LayoutBottomIcon"
                                phosphor="RowsIcon"
                                remixicon="RiGalleryLine"
                              />
                            </Match>
                            <Match
                              when={team.logo.lucide === "AudioWaveformIcon"}
                            >
                              <IconPlaceholder
                                lucide="AudioWaveformIcon"
                                tabler="IconWaveSine"
                                hugeicons="AudioWave01Icon"
                                phosphor="WaveformIcon"
                                remixicon="RiPulseLine"
                              />
                            </Match>
                            <Match when={team.logo.lucide === "CommandIcon"}>
                              <IconPlaceholder
                                lucide="CommandIcon"
                                tabler="IconInnerShadowTop"
                                hugeicons="CommandIcon"
                                phosphor="CommandIcon"
                                remixicon="RiCommandLine"
                              />
                            </Match>
                          </Choose>
                        </Show>
                      </div>{" "}
                      {team.name}{" "}
                      <DropdownMenuShortcut>
                        ⌘{index() + 1}
                      </DropdownMenuShortcut>
                    </DropdownMenuItem>
                  )}
                </For>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem sx={styles.teamSwitcherDropdownMenuItem2}>
                  <div sx={styles.teamSwitcherDiv4}>
                    <IconPlaceholder
                      lucide="PlusIcon"
                      tabler="IconPlus"
                      hugeicons="PlusSignIcon"
                      phosphor="PlusIcon"
                      remixicon="RiAddLine"
                      {...styleProps(styles.teamSwitcherIconPlaceholder2)}
                    />
                  </div>
                  <div sx={styles.teamSwitcherDiv5}>Add team</div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </Show>
  )
}
