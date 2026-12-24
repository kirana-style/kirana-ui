"use client"

/**
 * The agent bridge, live: a settings form, and beside it an agent that is asked for one thing at a
 * time. No model runs: each is a fixed list of calls, made through the bridge as a model's would be.
 *
 * - Read is `snapshot()`: every control by its role and its name. The token is a password, so the
 *   agent is told there is one and not what it is.
 * - Act is `act()`. The page lets only a person turn the alerts off, so that step is refused, and
 *   the next one still runs (`continueOnFailure`).
 * - Suggest is `stage()`: the change shows in the form until you keep it or take it back.
 * - Ask presses a button marked `data-agent-confirm`, so a person is asked first.
 * - Undo is `undoSource("agent")`: what the agent changed is taken back, and what you changed stays,
 *   as `record()` keeps both.
 *
 * `onToolCall` tells the page when an agent is at work, and gives its Stop button the call to stop.
 */
import * as React from "react"
import { css, keyframes } from "@kirana-style/core"
import { createAgent } from "@kirana-ui/react/agent"
import type {
  Agent,
  AgentComponent,
  AgentResult,
  AgentStaged,
  AgentStep,
} from "@kirana-ui/react/agent"

import { IconPlaceholder } from "../../../icons/icon-placeholder"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog"
import { Button } from "../ui/button"
import { Input } from "../ui/input"
import { Label } from "../ui/label"
import { SegmentedControl, SegmentedControlItem } from "../ui/segmented-control"
import { Slider } from "../ui/slider"
import { Spinner } from "../ui/spinner"
import { Switch } from "../ui/switch"
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../ui/trace"
import {
  breakpoint,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  space,
} from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"

type SceneId = "read" | "act" | "suggest" | "ask" | "undo"

/** What the agent is asked, each by one word, what you say and the call it makes. */
const SCENES: { id: SceneId; word: string; says: string; call: string }[] = [
  {
    id: "read",
    word: "Read",
    says: "What is on this page?",
    call: "snapshot()",
  },
  {
    id: "act",
    word: "Act",
    says: "Call it Atlas, turn the alerts off, and go to production.",
    call: "act()",
  },
  {
    id: "suggest",
    word: "Suggest",
    says: "How long should we keep the logs?",
    call: "stage()",
  },
  {
    id: "ask",
    word: "Ask",
    says: "Delete the project.",
    call: "act()",
  },
  {
    id: "undo",
    word: "Undo",
    says: "Take back what you did.",
    call: 'undoSource("agent")',
  },
]

/** The steps, as a model writes them: a control by its name, and what to do with it. */
const CHANGES: AgentStep[] = [
  { ref: "Project name", action: "setValue", args: ["Atlas"] },
  { ref: "Alerts", action: "setChecked", args: [false] },
  { ref: "Environment", action: "setValue", args: ["Production"] },
]
const SUGGESTION: AgentStep[] = [
  { ref: "Days of logs", action: "setValue", args: [90] },
]
const DELETION: AgentStep[] = [{ ref: "Delete project", action: "press" }]

/** How long the agent rests on a control, so its work can be followed. */
const PACE = { read: 260, act: 800 }

const rest = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

type Status = "waiting" | "running" | "done" | "failed"
type Line = {
  text: string
  ref?: string | undefined
  status: Status
  detail?: string | undefined
}

const REDUCED = "@media (prefers-reduced-motion: reduce)"
/** Where a row has room to spare, by the rows' own width. */
const WIDE = "@container (min-width: 22rem)"
/** Where the page and the agent fit side by side. */
const BESIDE = "@media (min-width: 44rem)"

/** A line that comes in settles from just under. */
const arrive = keyframes({
  from: { opacity: 0, translate: "0 3px" },
  to: { opacity: 1, translate: "0 0" },
})

const styles = {
  page: css({
    padding: { base: space[4], [BESIDE]: space[6], [breakpoint.lg]: space[7] },
  }),
  layout: css({
    display: "grid",
    rowGap: space[7],
    width: "100%",
    maxWidth: "66rem",
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [BESIDE]: "minmax(0, 1fr) minmax(0, 1fr)",
    },
  }),
  half: css({ display: "flex", flexDirection: "column", minWidth: 0 }),
  start: css({
    paddingInlineEnd: { [BESIDE]: space[5], [breakpoint.lg]: space[7] },
  }),
  end: css({
    paddingInlineStart: { [BESIDE]: space[5], [breakpoint.lg]: space[7] },
    borderInlineStartWidth: { [BESIDE]: "1px" },
    borderInlineStartStyle: "solid",
    borderInlineStartColor: theme.border,
  }),
  // A height of its own, so the Stop button comes and goes without moving the form.
  head: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
    height: space[8],
    marginBlockEnd: space[3],
  }),
  title: css({
    margin: 0,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    fontWeight: fontWeight.medium,
    color: theme.foreground,
  }),
  note: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
    marginInlineStart: "auto",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.mutedForeground,
  }),

  // A control's row: its name at the start, the control at the end. Ringed while the agent is on it.
  rows: css({
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: space[2],
    containerType: "inline-size",
  }),
  row: css({
    display: "flex",
    alignItems: "center",
    gap: space[3],
    minHeight: "3.25rem",
    paddingInlineStart: { base: space[3], [WIDE]: space[4] },
    paddingInlineEnd: space["2.5"],
    borderRadius: radius.lg,
    boxShadow: `inset 0 0 0 1px ${theme.border}`,
    outlineWidth: "2px",
    outlineStyle: "solid",
    outlineOffset: "2px",
    outlineColor: { base: "transparent", "[data-agent-here]": theme.ring },
    transitionProperty: "outline-color",
    transitionDuration: { base: "200ms", [REDUCED]: "0s" },
  }),
  name: css({
    display: "grid",
    minWidth: 0,
    whiteSpace: "nowrap",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.medium,
  }),
  // A label's own line is as high as its letters; here it is a row's, like the names beside it.
  label: css({ lineHeight: lineHeight.sm }),
  // Whose the value is, under the name, while it is the agent's.
  mark: css({
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    fontWeight: fontWeight.normal,
    color: theme.mutedForeground,
    animationName: { base: arrive, [REDUCED]: "none" },
    animationDuration: "220ms",
    animationTimingFunction: "ease-out",
  }),
  control: css({
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: space[3],
    width: { base: "10rem", [WIDE]: "12.5rem" },
    // A style whose letters are wide needs more for its segments.
    minWidth: { base: 0, "@container (min-width: 20rem)": "min-content" },
    marginInlineStart: "auto",
  }),
  fill: css({ width: "100%" }),
  days: css({
    flexShrink: 0,
    minWidth: "1.5rem",
    textAlign: "end",
    fontSize: fontSize.sm,
    fontVariantNumeric: "tabular-nums",
    color: theme.mutedForeground,
  }),

  // What was asked, as a message of yours, and under it the call and what came of it.
  work: css({
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    gap: space[4],
    minHeight: { base: "19.5rem", [BESIDE]: 0 },
  }),
  asked: css({
    animationName: { base: arrive, [REDUCED]: "none" },
    animationDuration: "220ms",
    animationTimingFunction: "ease-out",
    alignSelf: "flex-end",
    maxWidth: "85%",
    margin: 0,
    paddingInline: space["3.5"],
    paddingBlock: space[2],
    borderRadius: radius.xl,
    borderEndEndRadius: radius.sm,
    backgroundColor: theme.primary,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.primaryForeground,
  }),
  call: css({
    margin: 0,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    color: theme.foreground,
  }),
  quiet: css({ margin: 0, color: theme.mutedForeground }),
  empty: css({
    margin: "auto",
    maxWidth: "20rem",
    textAlign: "center",
    textWrap: "balance",
    fontSize: fontSize.sm,
    lineHeight: "1.6",
  }),
  found: css({
    display: "grid",
    margin: 0,
    padding: 0,
    listStyleType: "none",
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  }),
  // One that is not read yet keeps its line, so the list does not grow under the eye.
  one: css({
    display: "grid",
    gridTemplateColumns: "5.25rem minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: space[2],
    minHeight: space[9],
    borderBlockEndWidth: "1px",
    borderBlockEndStyle: "solid",
    borderBlockEndColor: theme.border,
    opacity: { base: 1, "[data-unread]": 0 },
    translate: { base: "0 0", "[data-unread]": "-6px 0" },
    transitionProperty: "opacity, translate",
    transitionDuration: { base: "220ms", [REDUCED]: "0s" },
  }),
  mono: css({
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    color: theme.mutedForeground,
  }),
  told: css({
    paddingInline: space["1.5"],
    paddingBlock: "1px",
    borderRadius: radius.sm,
    backgroundColor: theme.muted,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.foreground,
  }),
  toldNothing: css({
    backgroundColor: theme.foreground,
    color: theme.background,
  }),
  answer: css({ display: "flex", flexWrap: "wrap", gap: space[2] }),

  // Under the two halves, and over them where they stand one under the other.
  under: css({
    gridColumn: "1 / -1",
    order: { base: -1, [BESIDE]: 0 },
    paddingBlockStart: { [BESIDE]: space[5] },
    paddingBlockEnd: { base: space[4], [BESIDE]: 0 },
    borderBlockStartWidth: { [BESIDE]: "1px" },
    borderBlockEndWidth: { base: "1px", [BESIDE]: 0 },
    borderBlockStyle: "solid",
    borderBlockColor: theme.border,
  }),
  asks: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    gap: space[2],
  }),
  chosen: css({
    backgroundColor: {
      "*": null,
      base: theme.primary,
      ":hover": theme.primary,
    },
    color: {
      "*": null,
      base: theme.primaryForeground,
      ":hover": theme.primaryForeground,
    },
  }),
  here: css({
    width: "0.4375rem",
    height: "0.4375rem",
    borderRadius: radius.full,
    backgroundColor: theme.ring,
    boxShadow: `0 0 0 3px ${alpha.ring30}`,
  }),
}

/** A step in words, before it is taken. */
function describe({ ref, action, args = [] }: AgentStep) {
  if (action === "press") return `Press ${ref}`
  if (action === "setChecked") return `Turn ${ref} ${args[0] ? "on" : "off"}`
  return `Set ${ref} to ${String(args[0])}`
}

/** What a control holds, as the agent is told it. */
function held({ checked, value, confirm }: AgentComponent) {
  if (confirm !== undefined) return "asks a person"
  if (checked !== undefined) return checked ? "on" : "off"
  return String(value ?? "press")
}

/** Each step with what came of it. */
function outcome(steps: AgentStep[], result: AgentResult): Line[] {
  return steps.map((step, index) => {
    const line = { text: describe(step), ref: step.ref }
    const taken = result.steps[index]
    if (taken && !taken.error) return { ...line, status: "done" }
    if (!taken && index > result.steps.length)
      return { ...line, status: "waiting" }
    const said = taken?.error ?? result.error ?? ""
    return {
      ...line,
      status: "failed",
      // "Step 2 (Alerts): The page refused it: checked is still true", the middle of it.
      detail: said.replace(/^Step \d+ \(.*?\): /, "").split(":")[0],
    }
  })
}

export default function AgentBridgeDemo() {
  const form = React.useRef<HTMLDivElement>(null)
  const agent = React.useRef<Agent | null>(null)
  const [ready, setReady] = React.useState(false)

  const [scene, setScene] = React.useState<SceneId | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [lines, setLines] = React.useState<Line[]>([])
  const [found, setFound] = React.useState<AgentComponent[]>([])
  const [read, setRead] = React.useState(0)
  // The control the agent is on, and those whose value is the agent's.
  const [here, setHere] = React.useState<string | null>(null)
  const [marks, setMarks] = React.useState<Record<string, string>>({})
  const [suggested, setSuggested] = React.useState(false)

  const [days, setDays] = React.useState(30)
  const [alerts, setAlerts] = React.useState(true)
  const [deleted, setDeleted] = React.useState(false)
  // The question a marked step asks, and how your answer reaches the bridge.
  const [question, setQuestion] = React.useState<string | null>(null)
  const answer = React.useRef<(yes: boolean) => void>(() => {})

  // The call that runs, what is shown and not kept yet, and which thing was asked last.
  const stop = React.useRef<() => void>(() => {})
  const staged = React.useRef<AgentStaged | null>(null)
  const turn = React.useRef(0)
  const last = React.useRef<Promise<void>>(Promise.resolve())
  const pace = React.useRef(PACE.act)
  const mark = React.useRef(() => {})

  React.useEffect(() => {
    if (!form.current) return
    const made = createAgent({
      root: form.current,
      // The policy, asked before every step. This one lets the agent have them all, and marks the
      // control it is on; stopped while it rests there, the step is never taken.
      allow: async (action) => {
        if (action.undoes) return true
        setHere(action.label ?? null)
        setLines((all) =>
          all.map((line) =>
            line.ref === action.label ? { ...line, status: "running" } : line
          )
        )
        await rest(pace.current)
        return true
      },
      // Your answer, for a step on something marked `data-agent-confirm`.
      confirm: (action) =>
        new Promise<boolean>((resolve) => {
          answer.current = resolve
          setQuestion(action.confirm)
        }),
      // Each call as it starts and ends: what the page shows of an agent at work.
      onToolCall: (call) => {
        stop.current = call.phase === "start" ? () => call.abort() : () => {}
      },
    })
    agent.current = made
    mark.current = () => {
      const next: Record<string, string> = {}
      for (const { before, source, undone } of made.history())
        if (!undone && before.label)
          next[before.label] = source === "agent" ? "Set by the agent" : ""
      for (const { before } of staged.current?.applied ?? [])
        if (before.label) next[before.label] = "Only suggested"
      setMarks(next)
    }
    // What you change is kept too, each change with who made it.
    const stopRecording = made.record()
    const stopListening = made.subscribe((_, events) => {
      for (const event of events)
        if (event.source === "agent")
          setLines((all) =>
            all.map((line) =>
              line.ref === event.label && line.status === "running"
                ? { ...line, status: "done" }
                : line
            )
          )
      mark.current()
    })
    setReady(true)
    return () => {
      stopListening()
      stopRecording()
      agent.current = null
    }
  }, [])

  const reply = (yes: boolean) => {
    setQuestion(null)
    answer.current(yes)
  }

  /** One of the things it can be asked, played on the form. `over` says another was asked since. */
  const run = async (id: SceneId, bridge: Agent, over: () => boolean) => {
    const byAgent = () =>
      bridge.history().filter((each) => each.source === "agent" && !each.undone)

    if (id === "read") {
      const all = bridge.snapshot()
      setFound(all)
      for (let at = 0; at <= all.length; at++) {
        setRead(at)
        setHere(all[at]?.label ?? null)
        await rest(PACE.read)
        if (over()) return
      }
      return
    }

    const take = async (steps: AgentStep[]) => {
      setLines(
        steps.map((step) => ({
          text: describe(step),
          ref: step.ref,
          status: "waiting",
        }))
      )
      const result = await bridge.act({ steps, continueOnFailure: true })
      if (!over()) setLines(outcome(steps, result))
    }

    if (id === "act") {
      // Asked again, it begins from the form as you left it.
      await bridge.undoSource("agent")
      return take(CHANGES)
    }
    if (id === "ask") {
      setDeleted(false)
      return take(DELETION)
    }
    if (id === "suggest") {
      const logs = bridge
        .snapshot()
        .find((each) => each.label === "Days of logs")
      if (Number(logs?.value) === 90) await bridge.undoSource("agent")
      setLines([
        {
          text: "Show 90 in Days of logs",
          ref: "Days of logs",
          status: "waiting",
        },
      ])
      const result = await bridge.stage({ steps: SUGGESTION })
      if (over()) return void (await result.revert())
      if (!result.ok) return setLines(outcome(SUGGESTION, result))
      staged.current = result
      setSuggested(true)
      return setLines([
        {
          text: "Show 90 in Days of logs",
          status: "done",
          detail: "Not kept yet",
        },
      ])
    }
    // With nothing to take back, it does its work first.
    if (byAgent().length === 0) {
      pace.current = 0
      await bridge.act({ steps: CHANGES, continueOnFailure: true })
      pace.current = PACE.act
      await rest(PACE.act)
      if (over()) return
    }
    const names = [...new Set(byAgent().map((each) => each.before.label))]
    const result = await bridge.undoSource("agent")
    const now = bridge.snapshot()
    setLines([
      ...names.flatMap((name): Line[] => {
        const control = now.find((each) => each.label === name)
        return control && control.confirm === undefined
          ? [{ text: `${name} is ${held(control)} again`, status: "done" }]
          : []
      }),
      ...(result.error
        ? [{ text: result.error, status: "failed" } as const]
        : []),
    ])
  }

  const play = async (id: SceneId) => {
    const bridge = agent.current
    if (!bridge) return
    const mine = ++turn.current
    const over = () => mine !== turn.current
    // What is going on ends first: a question is answered no, a call stopped, a suggestion
    // taken back.
    reply(false)
    stop.current()
    const before = last.current
    let finish = () => {}
    last.current = new Promise((resolve) => {
      finish = resolve
    })
    setScene(id)
    setBusy(true)
    setSuggested(false)
    setLines([])
    setRead(0)
    await before
    await staged.current?.revert()
    staged.current = null
    if (!over()) await run(id, bridge, over)
    finish()
    if (over()) return
    mark.current()
    setHere(null)
    setBusy(false)
  }

  const decide = async (keep: boolean) => {
    const suggestion = staged.current
    if (!suggestion) return
    staged.current = null
    setSuggested(false)
    if (keep) suggestion.keep()
    else await suggestion.revert()
    mark.current()
    setLines([
      {
        text: keep ? "You kept it" : "You took it back",
        status: "done",
      },
    ])
  }

  const asked = SCENES.find((each) => each.id === scene)
  const row = (name: string) => ({
    mark: marks[name],
    here: here === name,
  })

  return (
    <div sx={[page.example, styles.page]}>
      <div
        data-agent-bridge-demo=""
        data-busy={busy ? "" : undefined}
        sx={styles.layout}
      >
        <section aria-label="Your page" sx={[styles.half, styles.start]}>
          <div sx={styles.head}>
            <h2 sx={styles.title}>Your page</h2>
            <div sx={styles.note}>
              {busy && scene !== "read" ? (
                <>
                  <span sx={styles.here} aria-hidden="true" />
                  An agent is at work
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => stop.current()}
                  >
                    Stop
                  </Button>
                </>
              ) : (
                "You can change it too"
              )}
            </div>
          </div>
          <div ref={form} sx={styles.rows}>
            <Row
              {...row("Project name")}
              name={
                <Label sx={styles.label} htmlFor="bridge-name">
                  Project name
                </Label>
              }
            >
              <Input id="bridge-name" defaultValue="Apollo" />
            </Row>
            <Row
              {...row("Environment")}
              name={
                <Label sx={styles.label} id="bridge-environment">
                  Environment
                </Label>
              }
            >
              <SegmentedControl
                aria-labelledby="bridge-environment"
                defaultValue="preview"
                sx={styles.fill}
              >
                <SegmentedControlItem value="preview">
                  Preview
                </SegmentedControlItem>
                <SegmentedControlItem value="production">
                  Production
                </SegmentedControlItem>
              </SegmentedControl>
            </Row>
            <Row
              {...row("Days of logs")}
              name={
                <Label sx={styles.label} id="bridge-days">
                  Days of logs
                </Label>
              }
            >
              <Slider
                aria-labelledby="bridge-days"
                min={7}
                max={90}
                value={[days]}
                onValueChange={(value) =>
                  setDays(Array.isArray(value) ? value[0] : value)
                }
              />
              <span sx={styles.days}>{days}</span>
            </Row>
            <Row
              {...row("Alerts")}
              name={
                <Label sx={styles.label} htmlFor="bridge-alerts">
                  Alerts
                </Label>
              }
            >
              <Switch
                id="bridge-alerts"
                checked={alerts}
                // The page's own rule: only a person turns the alerts off.
                onCheckedChange={(checked, details) => {
                  if (details.source === "agent" && !checked) details.cancel()
                  else setAlerts(checked)
                }}
              />
            </Row>
            <Row
              {...row("API token")}
              name={
                <Label sx={styles.label} htmlFor="bridge-token">
                  API token
                </Label>
              }
            >
              <Input
                id="bridge-token"
                type="password"
                defaultValue="kui_live_5f3a9c"
                autoComplete="off"
              />
            </Row>
            <Row
              {...row("Delete project")}
              name={<Label sx={styles.label}>Danger zone</Label>}
            >
              <Button
                type="button"
                variant="destructive"
                data-agent-confirm="Deletes the project and its files"
                onClick={() => setDeleted(true)}
              >
                Delete project
              </Button>
            </Row>
          </div>
        </section>

        <section aria-label="The agent" sx={[styles.half, styles.end]}>
          <div sx={styles.head}>
            <h2 sx={styles.title}>The agent</h2>
            <span sx={styles.note}>Real calls, no model</span>
          </div>
          <div sx={styles.work} aria-live="polite">
            {asked ? (
              <>
                <p key={asked.id} sx={styles.asked}>
                  {asked.says}
                </p>
                <p sx={styles.call}>
                  <span sx={styles.quiet}>agent.</span>
                  {asked.call}
                </p>
                {scene === "read" ? (
                  <Found controls={found} read={read} />
                ) : (
                  <Trace>
                    {lines.map((line) => (
                      <Step key={line.text} {...line} />
                    ))}
                  </Trace>
                )}
                {suggested ? (
                  <div sx={styles.answer}>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => decide(true)}
                    >
                      Keep it
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => decide(false)}
                    >
                      Take it back
                    </Button>
                  </div>
                ) : null}
                {scene === "ask" && deleted ? (
                  <p sx={styles.quiet}>Deleted (not really).</p>
                ) : null}
              </>
            ) : (
              <p sx={[styles.quiet, styles.empty]}>
                Ask it for something. What it does shows here, and on the page
                beside it.
              </p>
            )}
          </div>
        </section>

        <div
          role="group"
          aria-label="Ask the agent"
          data-scenes=""
          sx={styles.under}
        >
          <div sx={styles.asks}>
            {SCENES.map(({ id, word }) => (
              <Button
                key={id}
                type="button"
                variant="outline"
                data-scene={id}
                aria-pressed={scene === id}
                disabled={!ready}
                sx={scene === id && styles.chosen}
                onClick={() => play(id)}
              >
                {word}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <AlertDialog
        open={question !== null}
        onOpenChange={(open) => {
          if (!open) reply(false)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              An agent wants to press Delete project
            </AlertDialogTitle>
            <AlertDialogDescription>
              {question}. The button is marked as needing a person, so the agent
              waits for your answer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => reply(false)}>
              Decline
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => reply(true)}>
              Allow
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/** A control of the page: ringed while the agent is on it, marked while its value is the agent's. */
function Row({
  name,
  mark,
  here,
  children,
}: {
  name: React.ReactNode
  mark?: string | undefined
  here: boolean
  children: React.ReactNode
}) {
  return (
    <div data-agent-here={here ? "" : undefined} sx={styles.row}>
      <span sx={styles.name}>
        {name}
        {mark ? <span sx={styles.mark}>{mark}</span> : null}
      </span>
      <div sx={styles.control}>{children}</div>
    </div>
  )
}

/** `snapshot()`: each control by its kind and its name, with what the agent is told it holds. */
function Found({
  controls,
  read,
}: {
  controls: AgentComponent[]
  read: number
}) {
  return (
    <ul sx={styles.found}>
      {controls.map((control, index) => {
        const told = held(control)
        return (
          <li
            key={control.ref}
            data-unread={index >= read ? "" : undefined}
            sx={styles.one}
          >
            <span sx={styles.mono}>{control.component}</span>
            <span>{control.label}</span>
            <span
              sx={[styles.told, told === "[redacted]" && styles.toldNothing]}
            >
              {told}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/** A step of the agent's: waiting, running, done, or failed with why. */
function Step({ text, status, detail }: Line) {
  return (
    <TraceLine
      status={
        status === "failed"
          ? "error"
          : status === "waiting"
            ? "pending"
            : status === "running"
              ? "running"
              : undefined
      }
    >
      <TraceIcon>
        {status === "running" ? (
          <Spinner />
        ) : status === "failed" ? (
          <IconPlaceholder
            lucide="CircleAlertIcon"
            tabler="IconExclamationCircle"
            hugeicons="AlertCircleIcon"
            phosphor="WarningCircleIcon"
            remixicon="RiErrorWarningLine"
          />
        ) : status === "waiting" ? (
          <IconPlaceholder
            lucide="CircleDashedIcon"
            tabler="IconCircleDashed"
            hugeicons="DashedLineCircleIcon"
            phosphor="CircleDashedIcon"
            remixicon="RiLoaderLine"
          />
        ) : (
          <IconPlaceholder
            lucide="CircleCheckIcon"
            tabler="IconCircleCheckFilled"
            hugeicons="CheckmarkCircle01Icon"
            phosphor="CheckCircleIcon"
            remixicon="RiCheckboxCircleFill"
          />
        )}
      </TraceIcon>
      <TraceTitle>{text}</TraceTitle>
      {detail ? <TraceDescription>{detail}</TraceDescription> : null}
    </TraceLine>
  )
}
