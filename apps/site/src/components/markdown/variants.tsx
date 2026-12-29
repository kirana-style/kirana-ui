/**
 * `<!-- ::frameworks -->`, under the title of a page published once per variant (a component per
 * framework and base): the docs registry's switch of the bases the page's framework has, as this
 * site's switch, and in the same row the chat runtime's on a page that shows a chat demo, then the
 * base's logo where it has an official one, as upstream's switcher shows it. The framework itself
 * is the sidebar's picker.
 */
import { usePage } from "@kirana-docs/react/document"
import { css } from "@kirana-style/core"

import { VariantSwitch } from "@/components/docs/variant-switch"
import { BaseLogo, hasBaseLogo } from "@/design/base-logos"
import { switchLook } from "@/design/kit/switch"
import { spacing, theme } from "@/design/tokens"
import type { Base } from "@workspace/registry/core/config"

import { RuntimePicker } from "./runtime"

const styles = {
  row: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: spacing[4],
    rowGap: spacing[2],
    marginBlockEnd: spacing[6],
  }),
  bases: css({ minWidth: 0, marginBlockEnd: 0 }),
  // The switch's ground is its frame.
  list: css({ borderWidth: 0 }),
  runtime: css({ marginInlineStart: "auto" }),
  logo: css({
    display: "grid",
    marginInlineStart: "auto",
    width: spacing[4],
    height: spacing[4],
    flexShrink: 0,
    color: theme.mutedForeground,
    opacity: 0.8,
  }),
  logoAfter: css({ marginInlineStart: { "*": null, base: 0 } }),
}

export function SiteVariants({
  runtimes,
}: {
  /** `ai-sdk,tanstack-ai`: the page shows a chat demo, so the chat runtime's switch is here. */
  runtimes?: string
}) {
  const variant = usePage()?.variant
  if (!variant) return null
  const [framework, base] = variant.id.split("/") as [string, Base?]
  const several =
    variant.siblings.filter((each) => each.id.startsWith(`${framework}/`))
      .length > 1
  const mark = base && hasBaseLogo(base)
  if (!several && !mark && !runtimes) return null
  return (
    <div sx={styles.row}>
      <VariantSwitch
        sx={styles.bases}
        listSx={[switchLook.list, styles.list]}
        linkSx={switchLook.link}
      />
      {runtimes ? <RuntimePicker sx={styles.runtime} /> : null}
      {mark ? (
        <span sx={[styles.logo, runtimes ? styles.logoAfter : null]}>
          <BaseLogo base={base} />
        </span>
      ) : null}
    </div>
  )
}
