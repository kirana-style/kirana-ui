/**
 * The page's frame, as the Kirana site's `Rail`: a centred column, 80rem at most, with nothing
 * drawn round it. The header, the footer and every section of a page outside the docs and
 * `/create` stand in one, so their edges line up down the page.
 */
import { css, props as styleProps } from "@kirana-style/core"

import type { Sx } from "@workspace/registry/lib/sx"

const styles = {
  rail: css({
    position: "relative",
    width: "100%",
    maxWidth: "80rem",
    marginInline: "auto",
  }),
}

export function Rail({
  as: Tag = "div",
  sx,
  children,
}: {
  as?: "div" | "section" | "main"
  sx?: Sx
  children?: React.ReactNode
}) {
  // A dynamic tag is not a host element the compiler can see, so the styles are spread as props.
  return <Tag {...styleProps(styles.rail, sx)}>{children}</Tag>
}
