/**
 * The site's switch: every choice between a few views (a package manager, Preview and Source, a
 * framework) is drawn the same way, as a quiet track with the chosen position a plate of the
 * page's white in it. It is the design system's tabs underneath, so the keyboard and the roles
 * are theirs.
 */
import { css } from "@kirana-style/core"

import {
  TabsList,
  TabsTrigger,
} from "@workspace/registry/bases/react-base/ui/tabs"
import type { Sx } from "@workspace/registry/lib/sx"

import { pointer, theme } from "../tokens.ts"
import { corner } from "./bloom.ts"

/** The look itself, for a row of tabs drawn elsewhere (the docs registry's). */
export const switchLook = {
  list: css({
    height: { "*": null, base: "auto" },
    gap: "2px",
    padding: "3px",
    borderRadius: { "*": null, base: corner(0.625) },
    backgroundColor: { "*": null, base: theme.muted },
  }),
  tab: css({
    flex: "none",
    height: { "*": null, base: "1.75rem" },
    paddingInline: { "*": null, base: "0.625rem" },
    paddingBlock: 0,
    borderRadius: { "*": null, base: corner(0.4375) },
    borderColor: { "*": null, base: "transparent" },
    backgroundColor: {
      "*": null,
      base: "transparent",
      "[data-active]": theme.background,
    },
    boxShadow: {
      "*": null,
      base: "none",
      ":focus-visible": `0 0 0 2px ${theme.ring}`,
    },
    fontSize: "0.8125rem",
    // The design system's line under the chosen tab is not drawn: the plate says it.
    "::after": { display: "none" },
  }),
  // A position that is a link to a page of its own, the page's own marked `aria-current`.
  link: css({
    minHeight: { "*": null, base: "1.75rem", [pointer.coarse]: "2.75rem" },
    paddingInline: { "*": null, base: "0.625rem" },
    borderRadius: { "*": null, base: corner(0.4375) },
    backgroundColor: {
      "*": null,
      base: "transparent",
      "[aria-current]": theme.background,
    },
    fontSize: "0.8125rem",
  }),
}

export function SwitchList({
  sx,
  ...props
}: Omit<React.ComponentProps<typeof TabsList>, "variant">) {
  return <TabsList {...props} sx={[switchLook.list, sx as Sx]} />
}

export function SwitchTab({
  sx,
  ...props
}: React.ComponentProps<typeof TabsTrigger>) {
  return <TabsTrigger {...props} sx={[switchLook.tab, sx as Sx]} />
}
