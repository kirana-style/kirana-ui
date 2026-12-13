/**
 * The small illustrations on the mega menu's featured cards, in the site's own pieces (a pane with
 * a rim of glass, `kit/bloom.ts`) at the menu's size: a terminal whose lines type in, and chips
 * with a tag; and two for the headless library, a pane of a component's unstyled parts and an
 * agent's call turning a switch on. Each stands on its card's field; all of it follows the design's
 * tokens and stops moving under reduced motion.
 */
import { Fragment } from "react"
import { css, keyframes } from "@kirana-style/core"

import { hue } from "@/components/page/hue"
import { easing, fontFamily } from "@workspace/registry/core/scales"
import { radius, theme } from "@workspace/registry/core/tokens"
import { PANE, TILE_RIM, corner, tone } from "@workspace/docs-ui/kit/bloom.ts"

import type { Featured } from "./nav"

const REDUCED = "@media (prefers-reduced-motion: reduce)"
const mix = (color: string, percent: number) =>
  `color-mix(in oklab, ${color} ${percent}%, transparent)`

/** A pane's rim at the menu's size: four pixels of glass, where a page's pane has six. */
const RIM = `0 0 0 4px ${PANE.glass}, 0 0 0 5px ${PANE.edge}, 0 18px 32px -18px ${PANE.fall}`

/** A terminal's line appearing, staying, and clearing for the next loop. */
const typeIn = keyframes({
  "0%": { opacity: 0, translate: "-4px 0" },
  "6%, 88%": { opacity: 1, translate: "0 0" },
  "96%, 100%": { opacity: 0, translate: "0 0" },
})
const blink = keyframes({
  "0%, 49%": { opacity: 1 },
  "50%, 100%": { opacity: 0 },
})

/** A part's outline taking the card's hue in its turn, then resting. */
const trace = keyframes({
  "0%, 100%": { borderColor: theme.border, backgroundColor: "transparent" },
  "8%, 26%": { borderColor: hue.base, backgroundColor: mix(hue.base, 10) },
  "36%": { borderColor: theme.border, backgroundColor: "transparent" },
})
/** The switch: off, turned on once the call has landed, and off again for the next loop. */
const SWITCH_TRAVEL = "10px"
const thumbOn = keyframes({
  "0%, 30%": { translate: "0 0" },
  "40%, 92%": { translate: `${SWITCH_TRAVEL} 0` },
  "100%": { translate: "0 0" },
})
const trackOn = keyframes({
  "0%, 30%": { backgroundColor: theme.input },
  "40%, 92%": { backgroundColor: hue.base },
  "100%": { backgroundColor: theme.input },
})
const stateOn = keyframes({
  "0%, 30%": { opacity: 0.45 },
  "40%, 92%": { opacity: 1 },
  "100%": { opacity: 0.45 },
})
/** The call being made: its pill's outline, just before the switch moves. */
const calling = keyframes({
  "0%, 14%": { borderColor: "transparent" },
  "22%, 34%": { borderColor: mix(tone.ink, 50) },
  "46%, 100%": { borderColor: "transparent" },
})

const LOOP = {
  animationDuration: "5s",
  animationTimingFunction: easing.inOut,
  animationIterationCount: "infinite",
} as const

const styles = {
  card: css({
    width: "236px",
    overflow: "hidden",
    borderRadius: corner(0.75),
    backgroundColor: PANE.fill,
    boxShadow: RIM,
    color: tone.ink,
    textAlign: "start",
  }),
  bar: css({
    paddingInline: "12px",
    paddingBlock: "7px",
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: PANE.rim,
    fontSize: "0.6875rem",
    fontWeight: 500,
    lineHeight: "1rem",
  }),
  body: css({
    display: "grid",
    paddingBlock: "6px",
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    lineHeight: "1.55",
  }),
  row: css({
    display: "flex",
    alignItems: "center",
    gap: "6px",
    paddingInline: "12px",
    paddingBlock: "1px",
    whiteSpace: "nowrap",
    overflow: "hidden",
  }),
  typed: css({
    animationName: { base: typeIn, [REDUCED]: "none" },
    animationDuration: "7s",
    animationTimingFunction: "ease-out",
    animationIterationCount: "infinite",
    animationFillMode: "both",
  }),
  prompt: css({ color: theme.mutedForeground }),
  strong: css({ color: theme.foreground }),
  caret: css({
    display: "inline-block",
    width: "6px",
    height: "0.9em",
    backgroundColor: theme.foreground,
    animationName: { base: blink, [REDUCED]: "none" },
    animationDuration: "1s",
    animationTimingFunction: "steps(1)",
    animationIterationCount: "infinite",
  }),
  stack: css({
    display: "grid",
    justifyItems: "center",
    gap: "10px",
  }),
  pill: css({
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    height: "1.75rem",
    borderRadius: corner(0.625),
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: "transparent",
    backgroundColor: PANE.fill,
    paddingInlineStart: "6px",
    paddingInlineEnd: "12px",
    whiteSpace: "nowrap",
    fontFamily: fontFamily.mono,
    fontSize: "0.6875rem",
    color: tone.ink,
    boxShadow: TILE_RIM,
  }),
  tag: css({
    display: "inline-flex",
    alignItems: "center",
    borderRadius: radius.md,
    paddingInline: "5px",
    paddingBlock: "1px",
    fontFamily: fontFamily.mono,
    fontSize: "0.5625rem",
    fontWeight: 500,
    lineHeight: "1rem",
    color: theme.mutedForeground,
    backgroundColor: theme.muted,
  }),
  // What it became, in ink, as the site's chips mark the one followed.
  tagStrong: css({ color: tone.onInk, backgroundColor: tone.ink }),
  // A component as its parts: each an outline with its name, no look of its own.
  parts: css({
    paddingInline: "10px",
    paddingBlockStart: "8px",
    paddingBlockEnd: "10px",
  }),
  part: css({
    display: "grid",
    gap: "6px",
    borderRadius: radius.md,
    borderWidth: "1px",
    borderStyle: "dashed",
    borderColor: theme.border,
    padding: "6px",
    fontFamily: fontFamily.mono,
    fontSize: "0.625rem",
    lineHeight: "1rem",
    whiteSpace: "nowrap",
    color: theme.mutedForeground,
    animationName: { base: trace, [REDUCED]: "none" },
    animationDuration: "6s",
    animationTimingFunction: easing.inOut,
    animationIterationCount: "infinite",
    animationFillMode: "both",
  }),
  partInner: css({
    paddingInline: "8px",
    paddingBlock: "2px",
    color: theme.foreground,
  }),
  partRow: css({
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    gap: "6px",
  }),
  // The agent's call, outlined as it is made.
  calling: css({
    animationName: { base: calling, [REDUCED]: "none" },
    ...LOOP,
  }),
  // The switch it turns on; at rest (and under reduced motion) it is on.
  track: css({
    display: "inline-flex",
    alignItems: "center",
    flexShrink: 0,
    width: "24px",
    height: "14px",
    borderRadius: radius.full,
    padding: "2px",
    backgroundColor: hue.base,
    animationName: { base: trackOn, [REDUCED]: "none" },
    ...LOOP,
  }),
  thumb: css({
    width: "10px",
    height: "10px",
    borderRadius: radius.full,
    backgroundColor: theme.background,
    boxShadow: "0 1px 2px rgb(0 0 0 / 0.2)",
    translate: `${SWITCH_TRAVEL} 0`,
    animationName: { base: thumbOn, [REDUCED]: "none" },
    ...LOOP,
  }),
  state: css({
    animationName: { base: stateOn, [REDUCED]: "none" },
    ...LOOP,
  }),
}

function Terminal({ lines }: { lines: readonly React.ReactNode[] }) {
  return (
    <div sx={styles.card}>
      <div sx={styles.bar}>~/app</div>
      <div sx={styles.body}>
        {lines.map((line, index) => (
          <div
            key={index}
            sx={[styles.row, styles.typed]}
            style={{ animationDelay: `${index * 0.55}s` }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  )
}

function Pills({
  from,
  to,
}: {
  from: [tag: string, text: string]
  to: [tag: string, text: string]
}) {
  return (
    <div sx={styles.stack}>
      <span sx={styles.pill}>
        <span sx={styles.tag}>{from[0]}</span>
        {from[1]}
      </span>
      <span sx={styles.pill}>
        <span sx={[styles.tag, styles.tagStrong]}>{to[0]}</span>
        {to[1]}
      </span>
    </div>
  )
}

/** One component as its parts, nested as they are written: a root, and in it a trigger and a popup. */
function Parts({
  file,
  root,
  parts,
}: {
  file: string
  root: string
  parts: readonly [string, string]
}) {
  return (
    <div sx={styles.card}>
      <div sx={styles.bar}>{file}</div>
      <div sx={styles.parts}>
        <div sx={styles.part}>
          {root}
          <div sx={styles.partRow}>
            {parts.map((part, index) => (
              <span
                key={part}
                sx={[styles.part, styles.partInner]}
                style={{ animationDelay: `${(index + 1) * 1.5}s` }}
              >
                {part}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/** An agent's call, and the switch it turns on. */
function AgentAct({ call, state }: { call: string; state: string }) {
  return (
    <div sx={styles.stack}>
      <span sx={[styles.pill, styles.calling]}>
        <span sx={styles.tag}>agent</span>
        {call}
      </span>
      <span sx={styles.pill}>
        <span sx={[styles.tag, styles.tagStrong]}>switch</span>
        <span sx={styles.track}>
          <span sx={styles.thumb} />
        </span>
        <span sx={styles.state}>{state}</span>
      </span>
    </div>
  )
}

const prompt = <span sx={styles.prompt}>$</span>

export function MenuArt({ kind }: { kind: Featured["art"] }) {
  switch (kind) {
    case "start":
      return (
        <Terminal
          lines={[
            <Fragment key="1">
              {prompt}
              <span sx={styles.strong}>npx kirana-style ui init</span>
            </Fragment>,
            <Fragment key="2">
              {prompt}
              <span sx={styles.strong}>npx kirana-style ui add button</span>
            </Fragment>,
            <Fragment key="3">
              {prompt}
              <span sx={styles.caret} />
            </Fragment>,
          ]}
        />
      )
    case "compile":
      return (
        <Pills from={["tw", "px-4 py-2"]} to={["kirana", "paddingInline"]} />
      )
    case "parts":
      return (
        <Parts
          file="dialog.tsx"
          root="Dialog.Root"
          parts={["Trigger", "Popup"]}
        />
      )
    case "agent":
      return <AgentAct call="agent.act({ … })" state="data-checked" />
  }
}
