/**
 * The home page's "for agents" chapter, under the hero, in the Kirana site's own language of cards.
 * Three picture cards, one per thing an agent does with Kirana UI: Build is a wrong width and what
 * the compiler really answers (`kirana-style check --format json`, its fields drawn), Drive the
 * steps of the agent bridge landing in a form one by one, Compose an answer made of the components
 * the A2UI catalog holds. Every command and call in a drawing is on the docs page its card links to.
 *
 * Under them the bridge runs for real, on a pane in front of a field: the registry's own demo
 * (`agent-bridge-demo`, on the Kirana Primitives base), framed in the reader's design. Across the
 * field's lower edge a dock plays it: each button is one thing to ask the agent, run in the frame by
 * the demo's own button, with its line under it and the way to its part of the bridge's page. Come
 * into view, it plays the first two by itself, once, and points at the next.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { css, keyframes } from "@kirana-style/core"
import {
  ArrowTurnBackwardIcon,
  ArrowUpRight01Icon,
  Cursor02Icon,
  Idea01Icon,
  UserQuestion01Icon,
  ViewIcon,
} from "@hugeicons/core-free-icons"

import { DocsLink } from "@/components/docs-link"
import { SERIF } from "@/components/kirana-type"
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

/** A ring that leaves the button it asks you to press. */
const beckon = keyframes({
  from: { opacity: 0.8, inset: "0px" },
  to: { opacity: 0, inset: "-9px" },
})

const run = keyframes({
  from: { translate: "-100% 0" },
  to: { translate: "222% 0" },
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

  // The bridge, running: what to do in a line, then a pane in front of a field; from `md`, room
  // under it for the dock to sit across the field's edge.
  bridge: css({
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    marginBlockStart: { base: space[10], [breakpoint.md]: space[14] },
  }),
  lead: css({
    display: "grid",
    gap: space[2],
    marginBlockEnd: { base: space[5], [breakpoint.md]: space[7] },
  }),
  leadTitle: css({
    margin: 0,
    fontFamily: SERIF,
    fontSize: { base: "1.5rem", [breakpoint.md]: "1.875rem" },
    lineHeight: "1.2",
    letterSpacing: "-0.03em",
    fontWeight: fontWeight.medium,
    color: theme.foreground,
    textWrap: "balance",
  }),
  leadMore: css({ color: theme.mutedForeground }),
  leadText: css({
    margin: 0,
    maxWidth: "40rem",
    fontSize: fontSize.base,
    lineHeight: "1.6",
    color: theme.mutedForeground,
    textWrap: "pretty",
  }),
  stage: css({
    display: "grid",
    padding: { base: space[3], [breakpoint.md]: space[8] },
    paddingBlockEnd: { [breakpoint.lg]: "4.5rem" },
    order: 2,
    borderRadius: { base: corner(1.25), [breakpoint.md]: corner(1.75) },
  }),
  live: css({
    minWidth: 0,
    overflow: "hidden",
    borderRadius: corner(1),
  }),
  // The page and the agent side by side where they fit, one under the other elsewhere. The demo says
  // its own height once it is there; until then this is its height in the default design.
  frame: css({
    display: "block",
    width: "100%",
    height: {
      base: "49.75rem",
      "@media (min-width: 54rem)": "28.25rem",
    },
    borderWidth: 0,
    backgroundColor: theme.background,
  }),

  // What it can be asked, as a dock of buttons: from `lg` a pane half on the field and half on the
  // page, the one that plays on an ink plate. Below it the form and the agent are taller than the
  // screen, so the dock comes before them and stays in view, under the header, while they are.
  dock: css({
    order: { base: 1, [breakpoint.lg]: 3 },
    position: { base: "sticky", [breakpoint.lg]: "relative" },
    insetBlockStart: { base: "4.5rem", [breakpoint.lg]: "auto" },
    zIndex: 1,
    justifySelf: { base: "stretch", [breakpoint.lg]: "center" },
    display: "grid",
    gridTemplateColumns: {
      base: "repeat(5, minmax(0, 1fr))",
      [breakpoint.lg]: "repeat(5, auto)",
    },
    gap: "0.25rem",
    marginBlockStart: { [breakpoint.lg]: "-1.75rem" },
    marginBlockEnd: { base: space[3], [breakpoint.lg]: 0 },
    padding: "0.375rem",
    borderRadius: corner(1),
    backgroundColor: PANE.fill,
    boxShadow: {
      base: `0 0 0 1px ${PANE.rim}, 0 14px 28px -18px ${PANE.fall}`,
      [breakpoint.lg]: RIM,
    },
  }),
  choice: css({
    position: "relative",
    display: "flex",
    flexDirection: { base: "column", [breakpoint.md]: "row" },
    alignItems: "center",
    justifyContent: "center",
    gap: { base: "0.1875rem", [breakpoint.md]: space[2] },
    height: { base: "3.25rem", [breakpoint.md]: "2.75rem" },
    paddingInline: { base: space[1], [breakpoint.md]: space[4] },
    borderStyle: "none",
    borderRadius: corner(0.625),
    backgroundColor: {
      base: PANE.inner,
      ":hover": `color-mix(in oklab, ${tone.ink} 10%, ${PANE.fill})`,
    },
    fontSize: { base: "0.75rem", [breakpoint.md]: "0.875rem" },
    lineHeight: 1,
    fontWeight: fontWeight.medium,
    color: tone.ink,
    cursor: "pointer",
    scale: { base: "1", ":active": "0.97" },
    transitionProperty: "background-color, color, scale",
    transitionDuration: { base: "160ms", [REDUCED]: "0s" },
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineWidth: "2px",
    outlineOffset: "2px",
    outlineColor: live,
  }),
  choiceOn: css({
    overflow: "hidden",
    backgroundColor: { base: tone.ink, ":hover": tone.ink },
    color: tone.onInk,
  }),
  // The one to press next, once the demo has played by itself.
  choiceNext: css({
    "::after": {
      content: "''",
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      boxShadow: `0 0 0 2px ${live}`,
      opacity: 0,
      pointerEvents: "none",
      animationName: { base: beckon, [REDUCED]: "none" },
      animationDuration: "1.8s",
      animationTimingFunction: "ease-out",
      animationIterationCount: 4,
    },
  }),
  // While it plays, a light runs along the button's foot.
  playing: css({
    position: "absolute",
    insetBlockEnd: 0,
    insetInlineStart: 0,
    width: "45%",
    height: "2px",
    backgroundImage:
      "linear-gradient(90deg, transparent, currentColor, transparent)",
    animationName: run,
    animationDuration: "1.3s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
    display: { [REDUCED]: "none" },
  }),
  // The chosen one, in a line, and the way to its page at the end.
  chosen: css({
    order: 4,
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

const BRIDGE = "/docs/ai/agent-bridge"

/**
 * What the agent can be asked, in the order the dock offers it: the demo's own button for it
 * (`data-scene`), a word, its line, and where it is explained.
 */
const ASKS: readonly {
  scene: string
  word: string
  icon: IconProps["icon"]
  title: string
  text: string
  at: string
}[] = [
  {
    scene: "read",
    word: "Read",
    icon: ViewIcon,
    title: "It reads the controls, not the pixels.",
    text: "Each by its role, its name and what it holds. A password is never told.",
    at: "what-it-can-ask-of-each-component",
  },
  {
    scene: "act",
    word: "Act",
    icon: Cursor02Icon,
    title: "It asks the way a person does.",
    text: "Every step runs the control's own handlers, so your page can refuse one, as it does here.",
    at: "it-asks-the-way-a-person-does",
  },
  {
    scene: "suggest",
    word: "Suggest",
    icon: Idea01Icon,
    title: "It can show a change first.",
    text: "The suggestion sits in the control until you keep it or take it back.",
    at: "show-a-suggestion-before-it-is-kept",
  },
  {
    scene: "ask",
    word: "Ask",
    icon: UserQuestion01Icon,
    title: "It asks before what matters.",
    text: "Mark a control, and a step on it waits for a person's answer.",
    at: "you-decide-what-an-agent-may-do",
  },
  {
    scene: "undo",
    word: "Undo",
    icon: ArrowTurnBackwardIcon,
    title: "Its work comes undone on its own.",
    text: "The agent's changes are taken back, and yours stay.",
    at: "undo-what-the-agent-did",
  },
]

/** How long what it did stands before it goes on by itself. */
const PAUSE = 1400

/**
 * The demo in its frame, from the page around it: `play` presses the demo's own button, `busy` says
 * whether one plays. The frame is this site's own page, so its document can be read. It also takes
 * the demo's height, which a design changes (Luma's and Sera's are taller than Nova's).
 */
function useDemo() {
  const frame = useRef<HTMLIFrameElement>(null)
  const [loaded, setLoaded] = useState(0)
  const [demo, setDemo] = useState<HTMLElement | null>(null)
  const [busy, setBusy] = useState(false)
  // Asked for before the frame was there: played as it comes.
  const waiting = useRef<string | null>(null)

  useEffect(() => {
    const element = frame.current
    const inside = element?.contentWindow as (Window & typeof globalThis) | null
    if (!element || !inside || loaded === 0) return
    const page = inside.document
    let found: HTMLElement | null = null
    const fit = () => {
      if (!found) return
      const { paddingTop, paddingBottom } = getComputedStyle(
        found.parentElement!
      )
      const height =
        found.offsetHeight + parseFloat(paddingTop) + parseFloat(paddingBottom)
      element.style.height = `${Math.ceil(height)}px`
    }
    // The frame's own observers: this page's are not told of every change in another document.
    const sizes = new inside.ResizeObserver(fit)
    const look = () => {
      if (!found) {
        // Its buttons can be pressed once the demo has come alive.
        found = page.querySelector<HTMLElement>(
          "[data-agent-bridge-demo]:has([data-scene]:enabled)"
        )
        if (!found) return
        // The dock stands for them here.
        found.querySelector<HTMLElement>("[data-scenes]")!.hidden = true
        sizes.observe(found)
        setDemo(found)
      }
      setBusy("busy" in found.dataset)
    }
    const changes = new inside.MutationObserver(look)
    changes.observe(page.body, {
      attributes: true,
      attributeFilter: ["data-busy", "disabled"],
      childList: true,
      subtree: true,
    })
    look()
    return () => {
      sizes.disconnect()
      changes.disconnect()
      setDemo(null)
    }
  }, [loaded])

  const press = (scene: string) =>
    demo?.querySelector<HTMLElement>(`[data-scene="${scene}"]`)?.click()
  useEffect(() => {
    if (!demo || !waiting.current) return
    press(waiting.current)
    waiting.current = null
  })

  return {
    frame,
    onLoad: () => setLoaded((count) => count + 1),
    demo,
    busy,
    play(scene: string) {
      if (demo) press(scene)
      else waiting.current = scene
    },
  }
}

/** The bridge running, and the dock that plays it: one thing at a time. */
function Bridge() {
  const hydrated = useSyncExternalStore(subscribeNever, isClient, isServer)
  // The design the reader has, or the plain one: not the page's own colour for its other frames,
  // since this one stands on a field.
  const query = hydrated ? frameQuery({ plain: true }) : ""
  const { frame, onLoad, demo, busy, play } = useDemo()
  const stage = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState<number | null>(null)
  // It plays the first two by itself until the reader does anything in it: whose turn it is.
  const [alone, setAlone] = useState<"waiting" | "playing" | "over">("waiting")
  const chosen = open === null ? undefined : ASKS[open]

  const ask = (index: number) => {
    setOpen(index)
    play(ASKS[index]!.scene)
  }

  // Once most of it is in view. Never for a reader who asked for less motion.
  useEffect(() => {
    const element = stage.current
    if (!element || !demo || alone !== "waiting") return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry || entry.intersectionRect.height < innerHeight * 0.45) return
        setAlone("playing")
        ask(0)
      },
      { threshold: [0.2, 0.4, 0.6, 0.8, 1] }
    )
    seen.observe(element)
    return () => seen.disconnect()
  })
  // The first is over: the second, after a moment to read it.
  useEffect(() => {
    if (alone !== "playing" || busy) return
    const next = setTimeout(
      () => {
        if (open === 0) ask(1)
        else setAlone("over")
      },
      open === 0 ? PAUSE : 0
    )
    return () => clearTimeout(next)
  })
  // Whatever the reader does in the form is theirs: it does not go on over it.
  useEffect(() => {
    if (!demo || alone === "over") return
    const stay = () => setAlone("over")
    demo.addEventListener("pointerdown", stay)
    demo.addEventListener("keydown", stay)
    return () => {
      demo.removeEventListener("pointerdown", stay)
      demo.removeEventListener("keydown", stay)
    }
  }, [demo, alone])

  const next = alone === "over" && !busy && open === 1 ? 2 : -1

  return (
    <div sx={styles.bridge}>
      <div sx={styles.lead}>
        <h3 sx={styles.leadTitle}>
          Try it:{" "}
          <span sx={styles.leadMore}>an agent on a page you built.</span>
        </h3>
        <p sx={styles.leadText}>
          Press a button, and watch what the agent does with the form.
        </p>
      </div>
      <div ref={stage} sx={[field.base, field.azure, styles.stage]}>
        <div sx={[pane, styles.live]}>
          {hydrated ? (
            <iframe
              ref={frame}
              title="An agent working a settings form through the agent bridge"
              loading="lazy"
              data-plain-design=""
              src={`/preview/react/kirana/agent-bridge-demo${query ? `?${query}` : ""}`}
              sx={styles.frame}
              onLoad={onLoad}
            />
          ) : (
            <div sx={styles.frame} />
          )}
        </div>
      </div>
      <div sx={styles.dock} role="group" aria-label="Ask the agent">
        {ASKS.map((entry, index) => (
          <button
            key={entry.scene}
            type="button"
            aria-pressed={index === open}
            sx={[
              styles.choice,
              index === open && styles.choiceOn,
              index === next && styles.choiceNext,
            ]}
            onClick={() => {
              setAlone("over")
              ask(index)
            }}
          >
            <Icon icon={entry.icon} size="1.125rem" />
            {entry.word}
            {index === open && busy ? (
              <span sx={styles.playing} aria-hidden="true" />
            ) : null}
          </button>
        ))}
      </div>
      <div sx={styles.chosen}>
        <div aria-live="polite">
          <div key={open} sx={styles.line}>
            <span sx={styles.lineTitle}>
              {chosen?.title ?? "It works the page the way a person does."}
            </span>
            <span sx={styles.lineText}>
              {chosen?.text ??
                "It reads the controls, acts within your rules, and asks you before what you mark."}
            </span>
          </div>
        </div>
        <DocsLink
          href={chosen ? `${BRIDGE}#${chosen.at}` : BRIDGE}
          sx={styles.closer}
        >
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
