/**
 * The site's callout: the docs registry's, as a card of the page's white with a rim of colour all
 * round in its kind's colourway: note in azure, tip in lagoon, important in orchid, warning in
 * citrus, caution in garnet. Never a stripe down one side.
 */
import { css } from "@kirana-style/core"
import type { StyleHandle } from "@kirana-style/core"
import {
  Alert02Icon,
  CheckmarkCircle02Icon,
  Idea01Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons"

import { Callout } from "@/components/docs/callout"
import type { CalloutProps } from "@/components/docs/callout"
import { corner, field } from "@/design/kit/bloom"
import {
  fontSize,
  fontWeight,
  lineHeight,
  spacing,
  theme,
} from "@/design/tokens"
import { Icon } from "@workspace/shell/icon"

const KINDS: Record<
  string,
  { icon: typeof InformationCircleIcon; way: StyleHandle }
> = {
  note: { icon: InformationCircleIcon, way: field.azure },
  tip: { icon: Idea01Icon, way: field.lagoon },
  important: { icon: CheckmarkCircle02Icon, way: field.orchid },
  warning: { icon: Alert02Icon, way: field.citrus },
  caution: { icon: Alert02Icon, way: field.garnet },
}

const styles = {
  rim: css({
    padding: "3px",
    borderRadius: corner(1),
    marginBlockEnd: spacing[5],
  }),
  // The rim's radius less its width, so the two curves run together.
  callout: css({
    marginBlockEnd: 0,
    borderColor: "transparent",
    borderRadius: corner(0.8125),
    backgroundColor: theme.background,
    paddingInline: spacing[4],
    paddingBlock: spacing[3],
    "::after": { display: "none" },
  }),
  icon: css({ color: theme.foreground }),
  // The body's size, so it reads as the heading of what follows.
  title: css({
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    fontWeight: fontWeight.medium,
    color: theme.foreground,
  }),
  // The body is prose, read at full contrast.
  body: css({ color: theme.foreground }),
}

export function SiteCallout(props: CalloutProps) {
  const { icon, way } = KINDS[props.kind] ?? KINDS.note!
  return (
    <div sx={[field.base, way, styles.rim]}>
      <Callout
        {...props}
        icon={<Icon icon={icon} sx={styles.icon} />}
        sx={styles.callout}
        titleSx={styles.title}
        bodySx={styles.body}
      />
    </div>
  )
}
