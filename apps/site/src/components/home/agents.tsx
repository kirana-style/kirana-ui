/**
 * The home page's "for agents" chapter, under the hero, in the Kirana site's own language of cards.
 * Three picture cards, one per thing an agent does with Kirana UI: Build is a wrong width and what
 * the compiler really answers (`kirana-style check --format json`, its fields drawn), Drive the
 * steps of the agent bridge landing in a form one by one, Compose an answer made of the components
 * the A2UI catalog holds. Every command and call in a drawing is on the docs page its card links to.
 *
 * Under them the bridge runs for real, on a pane in front of a field: the registry's own demo
 * (`agent-bridge-demo`, on the Kirana Primitives base), framed in the reader's design. Across the
 * field's lower edge, as under the Kirana site's editor, a dock of what the bridge does, and the
 * chosen one's line with the way to its part of the bridge's page.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { css, keyframes } from "@kirana-style/core"
import {
  ArrowTurnBackwardIcon,
  ArrowUpRight01Icon,
  Cursor02Icon,
  Idea01Icon,
  StopCircleIcon,
  UserQuestion01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"

import { DocsLink } from "@/components/docs-link"
import { live } from "@/components/page/hue"
import { frameQuery } from "@/lib/page-design"
import { IllustratedCard } from "@/components/page/illustrated-card"
import { PageSection } from "@/components/page/page"
import {
  Chip,
  Piece,
  PieceRow,
  PieceRows,
  Tally,
  useTurn,
} from "@/components/scenery/kit"
import {
  PANE,
  RIM,
  corner,
  field,
  pane,
  tone,
} from "@workspace/docs-ui/kit/bloom.ts"
import {
  breakpoint,
  fontFamily,
  fontSize,
  fontWeight,
  space,
} from "@workspace/registry/core/scales"
import { theme } from "@workspace/registry/core/tokens"
import { Icon } from "@workspace/shell/icon"
import type { IconProps } from "@workspace/shell/icon"

const REDUCED = "@media (prefers-reduced-motion: reduce)"
const mix = (color: string, percent: number) =>
  `color-mix(in oklab, ${color} ${percent}%, transparent)`

/** The green of a fix, by day and by night. */
const SUCCESS = "light-dark(oklch(0.5 0.13 155), oklch(0.8 0.14 155))"

/** The chosen line settles in from just under. */
const settle = keyframes({
  from: { opacity: 0, translate: "0 4px" },
  to: { opacity: 1, translate: "0 0" },
})

const subscribeNever = () => () => {}
const isClient = () => true
const isServer = () => false

const styles = {
  grid: css({
    display: "grid",
    gap: { base: space[3], [breakpoint.md]: space[4] },
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.xl]: "repeat(3, minmax(0, 1fr))",
    },
  }),

  // Build: the diagnostic, with its code, what is wrong, its place and the fix.
  body: css({ display: "grid", gap: space["2.5"], padding: space[4] }),
  head: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space[2],
  }),
  code: css({
    display: "inline-flex",
    alignItems: "center",
    gap: space["1.5"],
    height: "1.5rem",
    paddingInline: space[2],
    borderRadius: corner(0.375),
    backgroundColor: mix(theme.destructive, 12),
    fontFamily: fontFamily.mono,
    fontSize: "0.75rem",
    fontWeight: fontWeight.medium,
    color: theme.destructive,
  }),
  codeDot: css({
    width: "0.375rem",
    height: "0.375rem",
    borderRadius: "50%",
    backgroundColor: "currentColor",
  }),
  mono: css({
    fontFamily: fontFamily.mono,
    fontSize: "0.75rem",
    color: tone.quiet,
  }),
  message: css({
    fontSize: "0.9375rem",
    fontWeight: fontWeight.medium,
    lineHeight: "1.45",
    color: tone.ink,
    textWrap: "pretty",
  }),
  help: css({
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    alignItems: "baseline",
    gap: space[2],
    paddingInline: space[3],
    paddingBlock: space[2],
    borderRadius: corner(0.625),
    backgroundColor: mix(SUCCESS, 11),
    fontSize: "0.8125rem",
    lineHeight: "1.5",
    color: tone.ink,
  }),
  helpKey: css({
    fontSize: "0.75rem",
    fontWeight: fontWeight.medium,
    color: SUCCESS,
  }),

  // Compose: the answer as it would be drawn, and the components it names.
  answer: css({
    display: "grid",
    gap: space[3],
    padding: space[4],
    borderRadius: corner(0.75),
    backgroundColor: PANE.inner,
  }),
  words: css({ display: "grid", gap: "0.375rem" }),
  answerTitle: css({
    fontSize: "0.9375rem",
    fontWeight: fontWeight.medium,
    color: tone.ink,
  }),
  answerText: css({
    fontSize: "0.8125rem",
    lineHeight: "1.5",
    color: tone.quiet,
  }),
  button: css({
    justifySelf: "start",
    paddingInline: space[3],
    paddingBlock: space["1.5"],
    borderRadius: corner(0.5),
    backgroundColor: tone.ink,
    fontSize: "0.75rem",
    fontWeight: fontWeight.medium,
    color: tone.onInk,
  }),
  // The part of the answer the chip under it names.
  part: css({
    borderRadius: corner(0.5),
    justifySelf: "start",
    outlineWidth: "1.5px",
    outlineStyle: "solid",
    outlineOffset: "3px",
    outlineColor: "transparent",
    transitionProperty: "outline-color",
    transitionDuration: { base: "220ms", [REDUCED]: "0s" },
  }),
  partOn: css({ outlineColor: live }),
  names: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space["1.5"],
  }),
  foot: css({
    display: "flex",
    alignItems: "center",
    height: "2.5rem",
    paddingInline: space[4],
    borderBlockStartWidth: "1px",
    borderBlockStartStyle: "solid",
    borderBlockStartColor: PANE.rim,
    fontFamily: fontFamily.mono,
    fontSize: "0.75rem",
    color: tone.ink,
  }),
  faint: css({ color: tone.faint }),

  // The bridge, running: a pane in front of a field, its bar saying what it is; from `md`, room
  // under it for the dock to sit across the field's edge.
  bridge: css({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }),
  stage: css({
    display: "grid",
    padding: { base: space[3], [breakpoint.md]: space[8] },
    paddingBlockEnd: { [breakpoint.md]: "4.5rem" },
    borderRadius: { base: corner(1.25), [breakpoint.md]: corner(1.75) },
  }),
  live: css({
    minWidth: 0,
    overflow: "hidden",
    borderRadius: corner(1),
  }),
  liveBar: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: space["2.5"],
    rowGap: space[1],
    margin: 0,
    paddingInline: { base: space[4], [breakpoint.md]: space[5] },
    paddingBlock: space[3],
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: PANE.rim,
    fontSize: "0.8125rem",
    lineHeight: "1.5",
    fontWeight: fontWeight.medium,
    color: tone.ink,
  }),
  dot: css({
    width: "0.4375rem",
    height: "0.4375rem",
    borderRadius: "50%",
    backgroundColor: live,
  }),
  liveNote: css({
    marginInlineStart: { [breakpoint.md]: "auto" },
    fontWeight: fontWeight.normal,
    color: tone.quiet,
  }),
  // The form and the agent side by side from `md`, one under the other below it. The demo says
  // its own height once it is there; until then this is its height in the default design.
  frame: css({
    display: "block",
    width: "100%",
    height: { base: "84rem", [breakpoint.md]: "44rem" },
    borderWidth: 0,
    backgroundColor: theme.background,
  }),

  // What the bridge does, as a dock: a pane half on the field and half on the page, the chosen one
  // on an ink plate. On a phone it stands under the field, on the page, so it is a quiet tile there:
  // a rim of glass is for a field.
  dock: css({
    position: "relative",
    zIndex: 1,
    justifySelf: "center",
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "2px",
    marginBlockStart: { base: space[4], [breakpoint.md]: "-1.625rem" },
    padding: "0.375rem",
    borderRadius: corner(1),
    backgroundColor: { base: tone.mist, [breakpoint.md]: PANE.fill },
    boxShadow: { [breakpoint.md]: RIM },
  }),
  choice: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
    height: "2.5rem",
    paddingInline: space[3],
    borderStyle: "none",
    borderRadius: corner(0.625),
    backgroundColor: "transparent",
    fontSize: "0.6875rem",
    fontWeight: fontWeight.semibold,
    letterSpacing: "0.05em",
    textTransform: "uppercase",
    color: { base: tone.quiet, ":hover": tone.ink },
    cursor: "pointer",
    transitionProperty: "background-color, color",
    transitionDuration: { base: "200ms", [REDUCED]: "0s" },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: live,
  }),
  choiceOn: css({
    backgroundColor: tone.ink,
    color: { base: tone.onInk, ":hover": tone.onInk },
  }),
  // The chosen one, in a line, and the way to its page at the end.
  chosen: css({
    display: "grid",
    alignItems: "center",
    justifyItems: "start",
    columnGap: space[8],
    rowGap: space[4],
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.md]: "minmax(0, 1fr) auto",
    },
    marginBlockStart: space[6],
    paddingInline: { base: space[1], [breakpoint.md]: space[2] },
  }),
  line: css({
    display: "grid",
    gap: space[1],
    animationName: { base: settle, [REDUCED]: "none" },
    animationDuration: "260ms",
    animationTimingFunction: "ease-out",
  }),
  lineTitle: css({
    fontSize: "1.125rem",
    fontWeight: fontWeight.medium,
    letterSpacing: "-0.015em",
    color: theme.foreground,
  }),
  // Two lines kept on a phone, where one of them wraps, so the page does not step.
  lineText: css({
    minHeight: { base: "2lh", [breakpoint.md]: "1lh" },
    fontSize: fontSize.sm,
    lineHeight: "1.65",
    color: theme.mutedForeground,
    textWrap: "pretty",
  }),
  closer: css({
    display: "inline-flex",
    alignItems: "center",
    gap: space[2],
    height: "2.5rem",
    paddingInline: space[4],
    borderRadius: corner(0.625),
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
    backgroundColor: { base: theme.background, ":hover": theme.muted },
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    color: theme.foreground,
    textDecorationLine: "none",
    whiteSpace: "nowrap",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
  }),
}

/** What the compiler answers `padding: 5`, each value a field of the JSON it prints. */
function BuildArt() {
  return (
    <Piece command="kirana-style check src --format json">
      <div sx={styles.body}>
        <div sx={styles.head}>
          <span sx={styles.code}>
            <span sx={styles.codeDot} />
            KRN1203
          </span>
          <span sx={styles.mono}>unitless-length</span>
        </div>
        <div sx={styles.message}>padding does not accept a bare number (5)</div>
        <div sx={styles.mono}>src/card.ts:5:3</div>
        <div sx={styles.help}>
          <span sx={styles.helpKey}>help</span>
          <span>write the unit, for example &quot;5px&quot;</span>
        </div>
      </div>
    </Piece>
  )
}

/** The controls a step sets, in the order it sets them. */
const SET = [
  ["Project name", "Atlas"],
  ["Region", "Singapore"],
  ["Alerts", "on"],
] as const

/** The bridge's steps landing in a form, and the one value it is never told. */
function DriveArt() {
  const turn = useTurn(SET.length)
  return (
    <Piece name="Project settings" note="agent.act()">
      <PieceRows>
        {SET.map(([name, value], index) => (
          <PieceRow key={name} name={name} value={value} on={index === turn} />
        ))}
        <PieceRow name="API token" value="[redacted]" />
      </PieceRows>
      <Tally start={[SET.length, "steps"]} end={[0, "screenshots"]} />
    </Piece>
  )
}

/** The components the answer is made of, by their names in the A2UI catalog. */
const PARTS = ["CardTitle", "CardDescription", "Button"] as const

/** An answer made of the catalog's components, one of them followed to its name. */
function ComposeArt() {
  const turn = useTurn(PARTS.length)
  const part = (index: number) => [
    styles.part,
    turn === index ? styles.partOn : null,
  ]
  return (
    <Piece name="The agent's answer" note="A2UI">
      <div sx={styles.body}>
        <div sx={styles.answer}>
          <div sx={styles.words}>
            <span sx={[styles.answerTitle, ...part(0)]}>Keep more logs?</span>
            <span sx={[styles.answerText, ...part(1)]}>
              You read past day 30 nine times.
            </span>
          </div>
          <span sx={[styles.button, ...part(2)]}>Keep 90 days</span>
        </div>
        <div sx={styles.names}>
          {PARTS.map((name, index) => (
            <Chip key={name} on={index === turn}>
              {name}
            </Chip>
          ))}
        </div>
      </div>
      <div sx={styles.foot}>
        <span>
          <span sx={styles.faint}>{"{"}</span> &quot;component&quot;: &quot;
          {PARTS[turn]}&quot; <span sx={styles.faint}>{"}"}</span>
        </span>
      </div>
    </Piece>
  )
}

/**
 * The bridge's demo, framed, made once hydrated. It takes the frame's width and says its own
 * height, which a design changes (Luma's and Sera's cards are taller than Nova's), so the pane
 * ends where the demo does.
 */
function Live() {
  const hydrated = useSyncExternalStore(subscribeNever, isClient, isServer)
  // The design the reader has, or the plain one: not the page's own colour for its other frames,
  // since this one stands on a field.
  const query = hydrated ? frameQuery({ plain: true }) : ""
  const frame = useRef<HTMLIFrameElement>(null)
  const [loaded, setLoaded] = useState(0)
  useEffect(() => {
    const element = frame.current
    const inside = element?.contentWindow as (Window & typeof globalThis) | null
    if (!element || !inside) return
    const page = inside.document
    let demo: HTMLElement | null = null
    // The frame's own observer: this page's is not told of every change in another document.
    const observer = new inside.ResizeObserver(() => {
      if (!demo) {
        // The frame's page may draw the demo after it has loaded.
        demo = page.querySelector<HTMLElement>("[data-agent-bridge-demo]")
        if (!demo) return
        observer.observe(demo)
      }
      const { paddingTop, paddingBottom } = getComputedStyle(
        demo.parentElement!
      )
      const height =
        demo.offsetHeight + parseFloat(paddingTop) + parseFloat(paddingBottom)
      element.style.height = `${Math.ceil(height)}px`
    })
    observer.observe(page.body)
    return () => observer.disconnect()
  }, [loaded])
  return (
    <div sx={[field.base, field.azure, styles.stage]}>
      <div sx={[pane, styles.live]}>
        <p sx={styles.liveBar}>
          <span sx={styles.dot} aria-hidden="true" />
          The agent bridge, running on this page
          <span sx={styles.liveNote}>Real calls, no model</span>
        </p>
        {hydrated ? (
          <iframe
            ref={frame}
            title="An agent working a settings form through the agent bridge"
            loading="lazy"
            data-plain-design=""
            src={`/preview/react/kirana/agent-bridge-demo${query ? `?${query}` : ""}`}
            sx={styles.frame}
            onLoad={() => setLoaded((count) => count + 1)}
          />
        ) : (
          <div sx={styles.frame} />
        )}
      </div>
    </div>
  )
}

const BRIDGE = "/docs/ai/agent-bridge"

/** What the bridge does: a word for the dock, its line, and where it is explained. */
const ABLE: readonly {
  word: string
  icon: IconProps["icon"]
  title: string
  text: string
  at: string
}[] = [
  {
    word: "Read",
    icon: ViewIcon,
    title: "It reads the controls, not the pixels.",
    text: "Each by its role, its name and what it holds. A password is never told.",
    at: "what-it-can-ask-of-each-component",
  },
  {
    word: "Act",
    icon: Cursor02Icon,
    title: "It asks the way a person does.",
    text: "Every step runs the control's own handlers, so your page can refuse it.",
    at: "it-asks-the-way-a-person-does",
  },
  {
    word: "Suggest",
    icon: Idea01Icon,
    title: "It can show a change first.",
    text: "The suggestion sits in the control until you keep it or take it back.",
    at: "show-a-suggestion-before-it-is-kept",
  },
  {
    word: "Ask",
    icon: UserQuestion01Icon,
    title: "It asks before what matters.",
    text: "Mark a control, and a step on it waits for a person's answer.",
    at: "you-decide-what-an-agent-may-do",
  },
  {
    word: "Stop",
    icon: StopCircleIcon,
    title: "It stops when you say so.",
    text: "Your page hears each call as it starts, and can end it there.",
    at: "show-that-an-agent-is-at-work",
  },
  {
    word: "Undo",
    icon: ArrowTurnBackwardIcon,
    title: "Its work comes undone on its own.",
    text: "The agent's changes are taken back, and yours stay.",
    at: "undo-what-the-agent-did",
  },
]

/** The bridge running, and what it does: one thing at a time, chosen on the dock. */
function Bridge() {
  const [open, setOpen] = useState(0)
  const chosen = ABLE[open]!
  return (
    <div sx={styles.bridge}>
      <Live />
      <div
        sx={styles.dock}
        role="group"
        aria-label="What the agent bridge does"
      >
        {ABLE.map((entry, index) => (
          <button
            key={entry.word}
            type="button"
            aria-pressed={index === open}
            sx={[styles.choice, index === open ? styles.choiceOn : null]}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setOpen(index)
            }}
            onFocus={() => setOpen(index)}
            onClick={() => setOpen(index)}
          >
            <Icon icon={entry.icon} size="1.125rem" />
            {entry.word}
          </button>
        ))}
      </div>
      <div sx={styles.chosen}>
        <div aria-live="polite">
          <div key={chosen.word} sx={styles.line}>
            <span sx={styles.lineTitle}>{chosen.title}</span>
            <span sx={styles.lineText}>{chosen.text}</span>
          </div>
        </div>
        <DocsLink href={`${BRIDGE}#${chosen.at}`} sx={styles.closer}>
          Take a closer look
          <Icon icon={ArrowUpRight01Icon} size="0.875rem" />
        </DocsLink>
      </div>
    </div>
  )
}

export function Agents() {
  return (
    <PageSection
      id="agents"
      label="For agents"
      title="Three things an agent does with it"
      lede="An agent adds the components, uses the page they make, and answers with them. Two of the three are released."
    >
      <div sx={styles.grid}>
        <IllustratedCard
          row
          way="iris"
          art={<BuildArt />}
          number="01"
          title="Build"
          note="3 skills"
          text="Skills teach a coding agent the commands and the rules. A wrong value does not ship: the compiler answers with a code, the line and the fix, as JSON the agent reads."
          links={[
            { title: "Agent skills", href: "/docs/agent-skills" },
            { title: "The commands", href: "/docs/cli" },
          ]}
        />
        <IllustratedCard
          row
          way="lagoon"
          art={<DriveArt />}
          number="02"
          title="Drive"
          note="no screenshots"
          text="The agent bridge reads each control by its role and asks it to act. Your policy decides what it may do, a person answers where you ask for one, and a secret is never read back."
          links={[{ title: "The agent bridge", href: BRIDGE }]}
        />
        <IllustratedCard
          row
          way="garnet"
          art={<ComposeArt />}
          number="03"
          title="Compose"
          note="being built"
          text="An agent answers with an interface made of the components your project already has, never with generated code. The catalog it chooses from is published; what draws the answer is not built yet."
          links={[{ title: "Where it stands", href: "/docs/ai/generative-ui" }]}
        />
      </div>
      <Bridge />
    </PageSection>
  )
}
