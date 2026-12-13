/**
 * `<!-- ::anatomy tree="Dialog.Root|no element[Dialog.Trigger,Dialog.Portal[…]]" -->`: a
 * component's parts as an outline, a row each, indented under the part that holds it, so the
 * structure is the markup: what a part may be written in is the row it is indented under. `rest`
 * lists the parts the picture does not hold, so none is left out.
 *
 * The tree is `Label|note[child,child]`: a note is what is true of the part's element ("no
 * element", "at the end of body"), drawn as small quiet pills after its name; a part with no
 * element has its name in a dashed pill. Names are in JetBrains Mono, as the picture names them.
 * The picture is the live demo on a pane, in front of the component's field: `place`, its place
 * among the components, gives the colourway, so neighbours never share one (`wayAt`).
 */
import { useEffect, useRef, useState } from "react"
import { css } from "@kirana-style/core"

import { field, pill, tone, wayAt, wayOf } from "../kit/bloom.ts"
import {
  alpha,
  fontSize,
  lineHeight,
  radius,
  spacing,
  theme,
} from "../tokens.ts"

/** The parts' names, in the face the picture names them in (loaded when the figure is drawn). */
const MONO =
  "'JetBrains Mono Variable', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

interface Part {
  label: string
  note?: string
  parts: Part[]
}

/** Reads `Label|note[child,child]`. */
function read(text: string): Part[] {
  let at = 0
  const list = (): Part[] => {
    const found: Part[] = []
    while (at < text.length && text[at] !== "]") {
      let name = ""
      while (at < text.length && !"[],".includes(text[at]!)) name += text[at++]
      const [label = "", note] = name.split("|")
      const part: Part = { label: label.trim(), parts: [] }
      if (note) part.note = note.trim()
      if (text[at] === "[") {
        at++
        part.parts = list()
        at++
      }
      if (part.label) found.push(part)
      if (text[at] === ",") at++
    }
    return found
  }
  return list()
}

const styles = {
  figure: css({
    marginBlock: spacing[6],
    marginInline: "0",
    padding: { base: spacing[3], "@media (min-width: 40rem)": spacing[6] },
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    borderRadius: radius.xl,
    backgroundColor: alpha.muted50,
    overflowX: "auto",
  }),
  // With a picture: the figure is the frame's edge, and the views share one bar.
  framed: css({
    // Under the figure's own conditions: a plain value would not take the wider one's place.
    padding: { base: "0", "@media (min-width: 40rem)": "0" },
    overflow: "hidden",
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
  inner: css({
    padding: { base: spacing[3], "@media (min-width: 40rem)": spacing[6] },
  }),
  // The outline: one row a part, the parts written inside it indented under it.
  outline: css({
    margin: "0",
    padding: "0",
    listStyleType: "none",
  }),
  branch: css({
    marginBlock: "0",
    marginInlineStart: spacing["1.5"],
    marginInlineEnd: "0",
    paddingBlock: "0",
    paddingInlineStart: spacing[4],
    paddingInlineEnd: "0",
    listStyleType: "none",
  }),
  row: css({ position: "relative" }),
  // A row inside another: a guide down from its parent, and a tick across to its name. The
  // last of its siblings ends the guide at its tick.
  nested: css({
    "::before": {
      content: "''",
      position: "absolute",
      top: "0.875rem",
      insetInlineStart: "-1rem",
      width: "0.625rem",
      borderBlockStartWidth: "1px",
      borderBlockStartStyle: "solid",
      borderBlockStartColor: tone.line,
    },
    "::after": {
      content: "''",
      position: "absolute",
      top: "0",
      bottom: { base: "0", ":last-child": "auto" },
      height: { ":last-child": "0.875rem" },
      insetInlineStart: "-1rem",
      borderInlineStartWidth: "1px",
      borderInlineStartStyle: "solid",
      borderInlineStartColor: tone.line,
    },
  }),
  head: css({
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing["1.5"],
    minHeight: "1.75rem",
  }),
  label: css({
    fontFamily: MONO,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    fontWeight: "500",
    color: tone.ink,
  }),
  // A part that draws no element of its own: its name in a dashed pill.
  ghost: css({
    paddingBlock: "0.0625rem",
    paddingInline: spacing["1.5"],
    borderWidth: "1px",
    borderStyle: "dashed",
    borderColor: tone.faint,
    borderRadius: pill,
  }),
  note: css({
    paddingInline: spacing["1.5"],
    borderRadius: pill,
    backgroundColor: tone.paper,
    boxShadow: `inset 0 0 0 1px ${tone.line}`,
    fontSize: "0.6875rem",
    lineHeight: "1.125rem",
    color: tone.quiet,
    whiteSpace: "nowrap",
  }),
  caption: css({
    marginBlockStart: spacing[4],
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
  }),
  rest: css({
    display: "flex",
    flexWrap: "wrap",
    gap: spacing[2],
    marginBlockStart: spacing[2],
  }),
  chip: css({
    paddingBlock: spacing[1],
    paddingInline: spacing["2.5"],
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: tone.line,
    borderRadius: pill,
    backgroundColor: tone.paper,
    fontFamily: MONO,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.foreground,
  }),
}

function Row({ part, nested }: { part: Part; nested?: boolean }) {
  const ghost = part.note?.startsWith("no element")
  const notes = part.note?.split(" · ") ?? []
  return (
    <li sx={[styles.row, nested && styles.nested]} data-slot="anatomy-part">
      <span sx={styles.head}>
        <code sx={[styles.label, ghost && styles.ghost]}>{part.label}</code>
        {notes.map((note) => (
          <span key={note} sx={styles.note}>
            {note}
          </span>
        ))}
      </span>
      {part.parts.length ? (
        <ul sx={styles.branch} role="list">
          {part.parts.map((each, at) => (
            <Row key={`${each.label}-${at}`} part={each} nested />
          ))}
        </ul>
      ) : null}
    </li>
  )
}

const VIEWS = [
  ["picture", "Picture"],
  ["structure", "Structure"],
] as const

export function Anatomy({
  tree = "",
  rest = "",
  demo,
  place,
  height = "460",
}: {
  tree?: string
  rest?: string
  /** The component's live demo: its picture is that demo, opened, with a line to each part. */
  demo?: string
  /** The component's place among the components, from 0: its colourway. */
  place?: string
  height?: string
}) {
  const parts = read(tree)
  const others = rest.split(",").filter(Boolean)
  const [view, setView] = useState<(typeof VIEWS)[number][0]>(
    demo ? "picture" : "structure"
  )
  // The picture says how tall it is once it is drawn: the frame is that tall, and no taller.
  const frame = useRef<HTMLIFrameElement>(null)
  const [tall, setTall] = useState(Number(height))
  // The names' face, from the site's own assets, once a figure is on the page.
  useEffect(() => {
    void import("@fontsource-variable/jetbrains-mono")
  }, [])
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
  if (!parts.length) return null
  return (
    <figure
      sx={[styles.figure, demo ? styles.framed : null]}
      data-slot="anatomy"
    >
      {demo ? (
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
      ) : null}
      {demo && view === "picture" ? (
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
        <div sx={demo ? styles.inner : null}>
          <ul sx={styles.outline} role="list">
            {parts.map((each, at) => (
              <Row key={`${each.label}-${at}`} part={each} />
            ))}
          </ul>
          <figcaption sx={styles.caption}>
            {demo
              ? "A dashed name is a part that draws no element of its own."
              : "Each row is a part, written inside the part it is indented under. A dashed name is a part that draws no element of its own."}
            {others.length ? " Parts this picture does not hold:" : null}
          </figcaption>
          {others.length ? (
            <div sx={styles.rest}>
              {others.map((each) => (
                <code key={each} sx={styles.chip}>
                  {each}
                </code>
              ))}
            </div>
          ) : null}
        </div>
      )}
    </figure>
  )
}
