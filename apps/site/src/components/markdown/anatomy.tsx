/**
 * `<!-- ::anatomy tree="Dialog.Root|no element[…]" demo="dialog" place="4" -->`: the docs registry's
 * outline of a component's parts, and beside it, on a page that names a `demo`, a picture: the live
 * component, opened, with a line to each part. The picture is a frame of the primitives' preview app
 * on the component's field: `place`, its place among the components, gives the colourway, so
 * neighbours never share one (`wayAt`).
 */
import { useEffect, useRef, useState } from "react"
import type { ComponentProps } from "react"
import { css } from "@kirana-style/core"

import { Anatomy } from "@/components/docs/anatomy"
import { field, wayAt, wayOf } from "@/design/kit/bloom"
import {
  alpha,
  breakpoint,
  fontSize,
  lineHeight,
  radius,
  spacing,
  theme,
} from "@/design/tokens"

const styles = {
  // The frame both views stand in, under one bar.
  frame: css({
    marginBlock: spacing[6],
    overflow: "hidden",
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    borderRadius: radius.xl,
  }),
  bar: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: spacing[2],
    paddingBlock: spacing[2],
    paddingInline: spacing[3],
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: theme.border,
    backgroundColor: theme.background,
  }),
  hint: css({
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  switch: css({ display: "flex", gap: spacing[1] }),
  view: css({
    paddingBlock: spacing[1],
    paddingInline: spacing[2],
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: { base: "transparent", '[aria-pressed="true"]': theme.border },
    borderRadius: radius.md,
    backgroundColor: {
      base: "transparent",
      '[aria-pressed="true"]': alpha.muted50,
    },
    color: {
      base: theme.mutedForeground,
      '[aria-pressed="true"]': theme.foreground,
    },
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    cursor: "pointer",
  }),
  // Transparent over the field: the demo's pane stands in it, the names round it.
  picture: css({
    display: "block",
    width: "100%",
    borderWidth: "0",
    backgroundColor: "transparent",
  }),
  // The outline in that frame: none of its own.
  outline: css({
    marginBlock: 0,
    borderWidth: 0,
    borderRadius: 0,
    padding: { base: spacing[3], [breakpoint.sm]: spacing[6] },
  }),
}

const VIEWS = [
  ["picture", "Picture"],
  ["structure", "Structure"],
] as const

type Outline = Pick<ComponentProps<typeof Anatomy>, "tree" | "rest">
type Picture = {
  /** The component's place among the components, from 0: its colourway. */
  place?: string
  height?: string
}

export function SiteAnatomy({
  demo,
  ...props
}: Outline &
  Picture & {
    /** The component's live demo. */
    demo?: string
  }) {
  const { place: _place, height: _height, ...outline } = props
  return demo ? <Pictured {...props} demo={demo} /> : <Anatomy {...outline} />
}

function Pictured({
  demo,
  place,
  height = "460",
  ...outline
}: Outline & Picture & { demo: string }) {
  const [view, setView] = useState<(typeof VIEWS)[number][0]>("picture")
  // The picture says how tall it is once it is drawn: the frame is that tall, and no taller.
  const frame = useRef<HTMLIFrameElement>(null)
  const [tall, setTall] = useState(Number(height))
  useEffect(() => {
    const heard = (event: MessageEvent) => {
      const said = event.data as { type?: string; height?: number } | null
      if (
        event.source !== frame.current?.contentWindow ||
        said?.type !== "kui-anatomy"
      )
        return
      if (typeof said.height === "number")
        setTall(Math.min(900, Math.max(200, Math.round(said.height))))
    }
    window.addEventListener("message", heard)
    return () => window.removeEventListener("message", heard)
  }, [])
  return (
    <div sx={styles.frame}>
      <div sx={styles.bar}>
        <span sx={styles.hint}>
          {view === "picture"
            ? "The live component, opened. Point at a name, or at a part."
            : "Each row is a part, written inside the part it is indented under."}
        </span>
        <div sx={styles.switch} role="group" aria-label="Anatomy as">
          {VIEWS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              sx={styles.view}
              aria-pressed={view === id}
              onClick={() => setView(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {view === "picture" ? (
        <div sx={[field.base, place ? wayAt(Number(place)) : wayOf(demo)]}>
          <iframe
            ref={frame}
            sx={styles.picture}
            style={{ height: `${tall}px` }}
            src={`/preview/primitives/?demo=${encodeURIComponent(demo)}&style=css&view=anatomy`}
            title={`The parts of ${demo}`}
            loading="lazy"
          />
        </div>
      ) : (
        <Anatomy
          {...outline}
          words={{
            caption:
              "A dashed name is a part that draws no element of its own.",
          }}
          sx={styles.outline}
        />
      )}
    </div>
  )
}
