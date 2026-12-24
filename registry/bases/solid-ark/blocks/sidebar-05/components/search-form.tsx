import { splitProps } from "solid-js"
import { css, props as styleProps } from "@kirana-style/core"
import { Label } from "../../../ui/label"
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarInput,
} from "../../../ui/sidebar"
import { IconPlaceholder } from "../../../ui/icon-placeholder"
import { inEveryStyle } from "../../../../../core/axes"
import { theme } from "../../../../../core/tokens"
import { space } from "../../../../../core/scales"
import type { Sx } from "@kirana-style/core"

export function SearchForm(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx"])
  const styles = {
    sidebarGroup: css({
      paddingBlock: { "*": null, base: space["0"] },
    }),
    sidebarGroupContent: css({
      position: { "*": null, base: "relative" },
    }),
    searchFormLabel: css({
      borderWidth: { "*": null, base: "0" },
      // Upstream's base layer gives every border `border-border`; the registry's reset cannot.
      borderColor: theme.border,
      clipPath: { "*": null, base: "inset(50%)" },
      height: { "*": null, base: "1px" },
      margin: { "*": null, base: "-1px" },
      overflow: { "*": null, base: "hidden" },
      padding: { "*": null, base: "0" },
      position: { "*": null, base: "absolute" },
      whiteSpace: { "*": null, base: "nowrap" },
      width: { "*": null, base: "1px" },
    }),
    sidebarInput: css({
      // `pl-*` for the icon, over Input's own padding in every style.
      paddingInlineStart: inEveryStyle({ base: space[8] }),
    }),
    icon: css({
      pointerEvents: "none",
      position: "absolute",
      top: "50%",
      left: space[2],
      width: space[4],
      height: space[4],

      translate: "0 -50%",
      opacity: "50%",
      userSelect: "none",
    }),
  }

  return (
    <form {...rest} {...styleProps(local.class, local.sx)}>
      <SidebarGroup sx={styles.sidebarGroup}>
        <SidebarGroupContent sx={styles.sidebarGroupContent}>
          <Label for="search" sx={styles.searchFormLabel}>
            Search
          </Label>
          <SidebarInput
            id="search"
            placeholder="Search the docs..."
            sx={styles.sidebarInput}
          />
          <IconPlaceholder
            lucide="SearchIcon"
            tabler="IconSearch"
            hugeicons="SearchIcon"
            phosphor="MagnifyingGlassIcon"
            remixicon="RiSearchLine"
            {...styleProps(styles.icon)}
          />
        </SidebarGroupContent>
      </SidebarGroup>
    </form>
  )
}
