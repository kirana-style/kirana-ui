/**
 * The docs registry's row of package managers as this site's switch, each manager with its logo:
 * over an install command, and alone over a command a dialog writes. Apart from the pages' own
 * tabs (`tabs.tsx`), whose menu on a phone `/create` would load for nothing.
 */
import type { ComponentProps } from "react"
import { css } from "@kirana-style/core"
import type { PackageManager } from "@kirana-docs/core/package-managers"

import { InstallTabs, PackageManagerTabs } from "@/components/docs/install-tabs"
import { BrandIcon, PACKAGE_MANAGER_ICONS } from "@/design/brand-icon"
import { switchLook } from "@/design/kit/switch"
import { breakpoint, spacing } from "@/design/tokens"

const styles = {
  manager: css({ gap: spacing["1.5"] }),
  // Six names outgrow a phone: below `sm` a manager is its logo, and its name is left to a
  // screen reader.
  name: css({
    position: { base: "absolute", [breakpoint.sm]: "static" },
    width: { base: "1px", [breakpoint.sm]: "auto" },
    height: { base: "1px", [breakpoint.sm]: "auto" },
    overflow: { base: "hidden", [breakpoint.sm]: "visible" },
    clipPath: { base: "inset(50%)", [breakpoint.sm]: "none" },
    whiteSpace: "nowrap",
  }),
}

const mark = (manager: PackageManager) => (
  <BrandIcon icon={PACKAGE_MANAGER_ICONS[manager]} size="0.875rem" />
)
/** The same on a ground that is dark in both schemes. */
const markOnDark = (manager: PackageManager) => (
  <BrandIcon
    icon={PACKAGE_MANAGER_ICONS[manager]}
    size="0.875rem"
    scheme="dark"
  />
)

const LOOK = {
  listSx: switchLook.list,
  tabSx: [switchLook.tab, styles.manager],
  nameSx: styles.name,
}

export function SiteInstallTabs(props: ComponentProps<typeof InstallTabs>) {
  return <InstallTabs {...props} {...LOOK} mark={mark} />
}

/** The row of managers alone, over a command a dialog writes itself (Create's, always dark). */
export function SiteManagerTabs(
  props: Pick<ComponentProps<typeof PackageManagerTabs>, "managers" | "sx">
) {
  return <PackageManagerTabs {...props} {...LOOK} mark={markOnDark} />
}
