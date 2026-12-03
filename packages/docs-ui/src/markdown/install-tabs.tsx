/**
 * `<!-- ::install packages="@kirana-style/core" dev="@kirana-style/vite" -->`: the install
 * command for npm, pnpm, Yarn, Bun, Vite+ and Deno, as pills rounded as the code (their logos
 * alone on a phone). The
 * chosen package manager is remembered, and every install block on the site follows it.
 *
 * `run="kirana-style@latest init"` shows how each one runs a package it has not installed, and
 * `exec="kirana-style check"` how it runs one the project has, and `create="vite-plus …"` how it
 * scaffolds with a `create-` package, and `script="lint build"` how it runs the project's own
 * scripts; `run` and `exec` take several commands separated by `;`. The commands are in
 * `@workspace/docs-core/package-managers.ts`, which the markdown twin reads too.
 *
 * The pills and the remembered choice are exported (`PackageManagerTabs`, `usePackageManager`), so
 * a dialog that writes a command (Get Code, Copy Prompt) offers the same managers, drawn the same,
 * and follows the same choice.
 */
import { useSyncExternalStore } from "react"
import { css } from "@kirana-style/core"

import {
  PACKAGE_MANAGERS,
  installLines,
} from "@workspace/docs-core/package-managers.ts"
import type { PackageManager as Manager } from "@workspace/docs-core/package-managers.ts"
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@workspace/registry/bases/react-base/ui/tabs"
import { tab, when } from "@workspace/registry/core/states"
import type { Sx } from "@workspace/registry/lib/sx"
import { alpha, breakpoint, fontFamily, spacing, theme } from "../tokens.ts"

import { BrandIcon, PACKAGE_MANAGER_ICONS } from "../brand-icon.tsx"
import { CopyButton } from "./code-block.tsx"

const KEY = "docs-ui:package-manager"
const EVENT = "docs-ui:package-manager"

/**
 * The card's corner, and inside its 3px the code panel's and the pills' track's, and inside the
 * track's 3px the pills': each nested corner the one around it less the space between.
 */
const CARD_RADIUS = "1.125rem"
const PANEL_RADIUS = `calc(${CARD_RADIUS} - 3px)`

const styles = {
  root: css({
    marginBlockEnd: spacing[5],
    borderRadius: CARD_RADIUS,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    backgroundColor: alpha.muted50,
    padding: "3px",
  }),
  // The pills' track sits on the card's 3px inset, as the code panel does, with the same 3px
  // between them: their edges line up.
  bar: css({
    display: "flex",
    alignItems: "center",
    gap: spacing[2],
    marginBlockEnd: "3px",
  }),
  // Six managers outgrow a phone: below `sm` each pill is its logo alone (named for assistive
  // technology and on hover), and if even that does not fit, the row scrolls; the copy button
  // stays put.
  tabs: css({
    minWidth: 0,
    overflowX: "auto",
    scrollbarWidth: "none",
  }),
  // The choice as pills, as the home page's framework switch: a track on the page's ground with a
  // hairline, the chosen manager a muted pill in it. Rounded as the code beneath (the panel's
  // radius, and inside its 3px the pills'), where the home page's switch is round.
  pills: css({
    borderRadius: { "*": null, base: PANEL_RADIUS },
    backgroundColor: { "*": null, base: theme.background },
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    height: { "*": null, base: "auto" },
    padding: { "*": null, base: "3px" },
    gap: { "*": null, base: "2px" },
  }),
  pill: css({
    flex: { "*": null, base: "none" },
    borderRadius: { "*": null, base: `calc(${PANEL_RADIUS} - 3px)` },
    paddingInline: {
      "*": null,
      base: spacing["2"],
      [breakpoint.sm]: spacing["2.5"],
    },
    paddingBlock: { "*": null, base: spacing["1"] },
    fontSize: { "*": null, base: "0.8125rem" },
    boxShadow: { "*": null, base: "none" },
    borderColor: { "*": null, base: "transparent" },
    backgroundColor: {
      "*": null,
      base: "transparent",
      ":hover": `color-mix(in oklab, ${theme.muted} 60%, transparent)`,
      ...when(tab.active, theme.muted),
    },
  }),
  label: css({ display: { base: "none", [breakpoint.sm]: "inline" } }),
  copy: css({
    marginInlineStart: "auto",
    marginInlineEnd: spacing[2],
    flexShrink: 0,
  }),
  panel: css({
    overflowX: "auto",
    borderRadius: PANEL_RADIUS,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    backgroundColor: theme.background,
    paddingInline: spacing[4],
    paddingBlock: spacing["3.5"],
    fontFamily: fontFamily.mono,
    fontSize: "0.8125rem",
    lineHeight: "1.6",
    whiteSpace: "pre",
  }),
}

function stored(): Manager {
  try {
    const value = localStorage.getItem(KEY)
    if (PACKAGE_MANAGERS.includes(value as Manager)) return value as Manager
  } catch {}
  return "npm"
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  return () => window.removeEventListener(EVENT, onChange)
}

/** The package manager the reader chose, npm until they do; every block and dialog follows it. */
export function usePackageManager(): Manager {
  // npm on the server; the saved choice after hydration.
  return useSyncExternalStore<Manager>(subscribe, stored, () => "npm")
}

function choose(next: Manager) {
  try {
    localStorage.setItem(KEY, next)
  } catch {}
  window.dispatchEvent(new Event(EVENT))
}

/**
 * The managers as pills, the chosen one remembered. `managers` narrows what is offered (a Vite+
 * project runs with `vp` alone); `value` is then the one shown as chosen. `scheme` is the ground
 * the pills stand on where it is not the page's (a dialog that is always dark).
 */
export function PackageManagerTabs({
  managers = PACKAGE_MANAGERS,
  value,
  scheme,
  sx,
}: {
  managers?: readonly Manager[]
  value: Manager
  scheme?: "light" | "dark"
  sx?: Sx
}) {
  return (
    <Tabs
      value={value}
      onValueChange={(next) => choose(next as Manager)}
      sx={[styles.tabs, sx]}
    >
      <TabsList aria-label="Package manager" sx={styles.pills}>
        {managers.map((name) => (
          <TabsTrigger
            key={name}
            value={name}
            aria-label={name}
            title={PACKAGE_MANAGER_ICONS[name].title}
            sx={styles.pill}
          >
            <BrandIcon
              icon={PACKAGE_MANAGER_ICONS[name]}
              size="0.875rem"
              scheme={scheme}
            />
            <span sx={styles.label}>{name}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

export function InstallTabs({
  packages = "",
  dev = "",
  run = "",
  exec = "",
  create = "",
  script = "",
}: {
  packages?: string
  dev?: string
  run?: string
  exec?: string
  create?: string
  script?: string
}) {
  const manager = usePackageManager()

  const command = installLines(manager, {
    packages,
    dev,
    run,
    exec,
    create,
    script,
  }).join("\n")

  return (
    <div sx={styles.root} data-slot="install-tabs">
      <div sx={styles.bar}>
        <PackageManagerTabs value={manager} />
        <CopyButton source={command} sx={styles.copy} />
      </div>
      <div sx={styles.panel}>{command}</div>
    </div>
  )
}
