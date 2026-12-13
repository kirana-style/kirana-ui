"use client"

/**
 * The agent bridge, live: a settings form on the left, and on the right an agent that is asked for
 * four things. No model runs: each request is a fixed list of steps, and they go through the bridge
 * exactly as a model's tool calls would.
 *
 * - The first runs its steps with `act`.
 * - The second is a suggestion (`stage`): it shows in the form until you keep it or take it back.
 * - The third asks for something the form keeps for a person, and goes on past the refusal
 *   (`continueOnFailure`).
 * - The last presses a button marked `data-agent-confirm`, so you are asked.
 *
 * `record()` keeps what you change beside what the agent does, so the agent's changes can be taken
 * back on their own (`undoSource`). The token is a password, so it is read back as redacted, and
 * `onToolCall` gives the Stop button the call to stop.
 */
import * as React from "react"
import { css } from "@kirana-style/core"
import { createAgent } from "@kirana-ui/react/agent"
import type {
  Agent,
  AgentChange,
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
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../ui/card"
import { Field, FieldGroup, FieldLabel } from "../ui/field"
import { Input } from "../ui/input"
import { SegmentedControl, SegmentedControlItem } from "../ui/segmented-control"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select"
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
  shadow,
  space,
} from "../../../core/scales"
import { alpha, radius, theme } from "../../../core/tokens"
import { page } from "../../../styles/page.styles"

const REGIONS = [
  { label: "Frankfurt", value: "frankfurt" },
  { label: "Singapore", value: "singapore" },
  { label: "Virginia", value: "virginia" },
]

type Request = {
  text: string
  /** The part of the bridge it goes through. */
  call: string
  /** Each is what a model's `act` call holds. */
  steps: AgentStep[]
  /** Shown as a suggestion, not kept until you say so. */
  suggests?: boolean
  continueOnFailure?: boolean
}

const REQUESTS: Request[] = [
  {
    text: "Call it Atlas, in Singapore, for production",
    call: "act",
    steps: [
      { ref: "Project name", action: "setValue", args: ["Atlas"] },
      { ref: "Region", action: "setValue", args: ["Singapore"] },
      { ref: "Environment", action: "setValue", args: ["Production"] },
    ],
  },
  {
    text: "Suggest how long to keep the logs",
    call: "stage",
    steps: [{ ref: "Days of logs", action: "setValue", args: [90] }],
    suggests: true,
  },
  {
    text: "Turn alerts off and keep two weeks of logs",
    call: "continueOnFailure",
    steps: [
      { ref: "Alerts", action: "setChecked", args: [false] },
      { ref: "Days of logs", action: "setValue", args: [14] },
    ],
    continueOnFailure: true,
  },
  {
    text: "Delete the project",
    call: "confirm",
    steps: [{ ref: "Delete project", action: "press" }],
  },
]

/** How long the agent rests on a control before it acts, so its work can be followed. */
const PACE = 700

type Status = "waiting" | "running" | "done" | "failed"
type Line = { text: string; ref?: string; status: Status; detail?: string }

const REDUCED = "@media (prefers-reduced-motion: reduce)"

const styles = {
  page: css({ padding: { base: space[4], [breakpoint.md]: space[8] } }),
  layout: css({
    display: "grid",
    alignItems: "stretch",
    gap: space[4],
    width: "100%",
    maxWidth: "64rem",
    gridTemplateColumns: {
      base: "minmax(0, 1fr)",
      [breakpoint.md]: "minmax(0, 5fr) minmax(0, 6fr)",
    },
  }),
  // A control's row: the ring says the agent is on it.
  field: css({
    borderRadius: radius.md,
    outlineWidth: "2px",
    outlineStyle: "solid",
    outlineOffset: "6px",
    outlineColor: {
      base: "transparent",
      "[data-agent-here]": alpha.ring50,
    },
    transitionProperty: "outline-color",
    transitionDuration: { base: "200ms", [REDUCED]: "0s" },
  }),
  label: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
    minHeight: space[5],
  }),
  // At the row's end: what the control holds, or the control itself.
  end: css({
    display: "flex",
    alignItems: "center",
    gap: space[2],
    marginInlineStart: "auto",
    fontVariantNumeric: "tabular-nums",
    color: theme.mutedForeground,
  }),
  segments: css({ width: "100%" }),
  // The shorter card's rows spread over the taller one's height.
  content: css({ display: "flex", flexGrow: 1 }),
  controls: css({ justifyContent: "space-between" }),
  footer: css({ justifyContent: "space-between", gap: space[2] }),
  quiet: css({ color: theme.mutedForeground }),

  panel: css({
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    gap: space[4],
  }),
  // What it can be asked, and what it did: rows on the muted fill, the chosen one raised.
  rows: css({
    display: "grid",
    gap: space["1.5"],
    margin: 0,
    padding: 0,
    listStyleType: "none",
  }),
  row: css({
    display: "flex",
    alignItems: "center",
    gap: space[3],
    width: "100%",
    minHeight: space[9],
    paddingInline: space[3],
    paddingBlock: space["1.5"],
    borderStyle: "none",
    borderRadius: radius.lg,
    backgroundColor: theme.muted,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    textAlign: "start",
    color: { base: theme.mutedForeground, ":enabled:hover": theme.foreground },
  }),
  request: css({
    cursor: { base: "pointer", ":disabled": "default" },
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
    transitionProperty: "color, background-color, box-shadow",
    transitionDuration: "150ms",
    color: { '[aria-pressed="true"]': theme.foreground },
    backgroundColor: { '[aria-pressed="true"]': theme.background },
    boxShadow: {
      '[aria-pressed="true"]': `0 0 0 1px ${alpha.foreground10}, ${shadow.sm}`,
    },
  }),
  chip: css({
    flexShrink: 0,
    marginInlineStart: "auto",
    paddingInline: space["1.5"],
    paddingBlock: "1px",
    borderRadius: radius.sm,
    backgroundColor: theme.background,
    boxShadow: `inset 0 0 0 1px ${alpha.foreground10}`,
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.foreground,
  }),
  // A phone's row is the request's alone.
  call: css({
    display: { base: "none", "@media (min-width: 30rem)": "inline" },
  }),
  chipOn: css({
    backgroundColor: theme.foreground,
    boxShadow: "none",
    color: theme.background,
  }),

  // The work itself, in a place of its own height, so nothing under it moves.
  work: css({
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    gap: space[3],
    minHeight: "7rem",
  }),
  answer: css({ display: "flex", flexWrap: "wrap", gap: space[2] }),

  record: css({
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    gap: space[3],
  }),
  // It scrolls in the card: a long list never makes the page longer.
  scroll: css({
    position: "relative",
    flexGrow: 1,
    minHeight: "8.5rem",
    borderRadius: radius.lg,
    outlineWidth: "2px",
    outlineStyle: { base: "none", ":focus-visible": "solid" },
    outlineColor: theme.ring,
  }),
  scrolled: css({ position: "absolute", inset: 0, overflowY: "auto" }),
  dot: css({
    flexShrink: 0,
    width: "0.4375rem",
    height: "0.4375rem",
    borderRadius: radius.full,
    boxShadow: `inset 0 0 0 1.5px ${theme.mutedForeground}`,
  }),
  dotAgent: css({ backgroundColor: theme.primary, boxShadow: "none" }),
  text: css({ minWidth: 0, overflowWrap: "anywhere", color: theme.foreground }),
  undone: css({
    color: theme.mutedForeground,
    textDecorationLine: "line-through",
  }),
  name: css({ fontWeight: fontWeight.medium, color: theme.foreground }),
  kind: css({ fontFamily: fontFamily.mono, fontSize: fontSize.xs }),
}

/** A step in words, before it is taken. */
function describe({ ref, action, args = [] }: AgentStep) {
  if (action === "press") return `Press ${ref}`
  if (action === "setChecked") return `Turn ${ref} ${args[0] ? "on" : "off"}`
  return `Set ${ref} to ${String(args[0])}`
}

/** What a control holds, as the agent is told it. */
function held({ checked, value, confirm }: AgentComponent) {
  if (confirm !== undefined) return "asks you first"
  if (checked !== undefined) return checked ? "on" : "off"
  return String(value ?? "press")
}

/** Each step with what came of it. Without `continueOnFailure` the first that fails ends the rest. */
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
      detail: said.replace(/^Step \d+ \(.*?\): /, ""),
    }
  })
}

export default function AgentBridgeDemo() {
  // The form is made again on Reset, and the bridge with it: its root is the form alone, so the
  // panel's own buttons are not something the agent can see or press.
  const [round, setRound] = React.useState(0)
  const form = React.useRef<HTMLDivElement>(null)
  const agent = React.useRef<Agent | null>(null)
  const [controls, setControls] = React.useState<AgentComponent[]>([])
  const [changes, setChanges] = React.useState<AgentChange[]>([])

  const [asked, setAsked] = React.useState<Request | null>(null)
  const [lines, setLines] = React.useState<Line[]>([])
  const [working, setWorking] = React.useState(false)
  const [staged, setStaged] = React.useState<AgentStaged | null>(null)
  const stop = React.useRef<() => void>(() => {})

  const [view, setView] = React.useState("controls")
  const [days, setDays] = React.useState(30)
  const [alerts, setAlerts] = React.useState(true)
  const [deleted, setDeleted] = React.useState(false)
  // The question a marked step asks, and how your answer reaches the bridge.
  const [question, setQuestion] = React.useState<string | null>(null)
  const answer = React.useRef<(yes: boolean) => void>(() => {})

  React.useEffect(() => {
    if (!form.current) return
    const made = createAgent({
      root: form.current,
      // The policy, asked before every step: this agent works the form's controls, no menu. It
      // also marks the control the agent is on, and rests there; stopped meanwhile, it ends at once.
      allow: async (action) => {
        if (!action.undoes) {
          setLines((all) =>
            all.map((line) =>
              line.ref === action.label
                ? { ...line, status: "running" }
                : line.status === "running"
                  ? { ...line, status: "failed" }
                  : line
            )
          )
          await new Promise((resolve) => setTimeout(resolve, PACE))
        }
        return action.component !== "menu-item"
      },
      // Your answer, for a step on something marked `data-agent-confirm`.
      confirm: (action) =>
        new Promise<boolean>((resolve) => {
          answer.current = resolve
          setQuestion(action.confirm)
        }),
      // Each call as it starts and ends: what the badge and the Stop button follow.
      onToolCall: (call) => {
        if (call.tool !== "act") return
        stop.current = () => call.abort()
        setWorking(call.phase === "start")
      },
    })
    agent.current = made
    const read = () => {
      setControls(made.snapshot())
      setChanges(made.history())
    }
    read()
    // What you change is kept too, each change with who made it.
    const stopRecording = made.record()
    const stopListening = made.subscribe((_, events) => {
      const landed = events.filter((event) => event.source === "agent")
      setLines((all) =>
        all.map((line) =>
          line.status === "running" &&
          landed.some((event) => event.label === line.ref)
            ? { ...line, status: "done" }
            : line
        )
      )
      read()
    })
    return () => {
      stopListening()
      stopRecording()
      agent.current = null
    }
  }, [round])

  const ask = async (request: Request) => {
    const bridge = agent.current
    if (!bridge) return
    setAsked(request)
    setView("changes")
    const { steps, suggests, continueOnFailure } = request
    const first: Line = {
      text: `Read ${bridge.snapshot().length} controls`,
      status: "done",
    }
    setLines([
      first,
      ...steps.map((step): Line => ({
        text: describe(step),
        ref: step.ref,
        status: "waiting",
      })),
    ])
    let result: AgentResult
    if (suggests) {
      // A suggestion is not one of the tools `onToolCall` hears, so it is given a signal to stop.
      const stopping = new AbortController()
      stop.current = () => stopping.abort()
      setWorking(true)
      const suggestion = await bridge.stage({ steps, signal: stopping.signal })
      setWorking(false)
      if (suggestion.ok) setStaged(suggestion)
      result = suggestion
    } else {
      result = await bridge.act({ steps, continueOnFailure })
    }
    setLines([first, ...outcome(steps, result)])
    setChanges(bridge.history())
  }

  const decide = async (keep: boolean) => {
    if (!staged || !agent.current) return
    if (keep) staged.keep()
    else await staged.revert()
    setStaged(null)
    setLines([
      {
        text: keep ? "You kept the suggestion" : "You took the suggestion back",
        status: "done",
      },
    ])
    setChanges(agent.current.history())
  }

  const takeBack = async () => {
    const bridge = agent.current
    if (!bridge) return
    setAsked(null)
    setView("changes")
    // Only what the agent changed; a control you changed since is left as you left it.
    const result = await bridge.undoSource("agent")
    setLines([
      {
        text: "Took back the agent's changes",
        status: "done",
        detail: result.error,
      },
    ])
    setChanges(bridge.history())
  }

  const reset = () => {
    setRound((value) => value + 1)
    setAsked(null)
    setView("controls")
    setLines([])
    setStaged(null)
    setDays(30)
    setAlerts(true)
    setDeleted(false)
  }

  const reply = (yes: boolean) => {
    setQuestion(null)
    answer.current(yes)
  }

  const standing = changes.filter((change) => !change.undone)
  const busy = working || staged !== null

  /** Whose a control's value is, while it is the agent's. */
  const markOf = (name: string) => {
    if (staged?.applied.some((change) => change.before.label === name))
      return "Suggested"
    const last = standing
      .filter((change) => change.before.label === name)
      .at(-1)
    return last?.source === "agent" ? "Agent" : undefined
  }
  const row = (name: string) => ({
    name,
    mark: markOf(name),
    here: lines.some((line) => line.ref === name && line.status === "running"),
  })

  return (
    <div sx={[page.example, styles.page]}>
      <div data-agent-bridge-demo="" sx={styles.layout}>
        <Card key={round} ref={form}>
          <CardHeader>
            <CardTitle>Project settings</CardTitle>
            <CardDescription>
              A form like any other. Change it yourself, or ask the agent.
            </CardDescription>
          </CardHeader>
          <CardContent sx={styles.content}>
            <FieldGroup sx={styles.controls}>
              <Row
                {...row("Project name")}
                label={
                  <FieldLabel htmlFor="bridge-name">Project name</FieldLabel>
                }
              >
                <Input id="bridge-name" defaultValue="Apollo" />
              </Row>
              <Row
                {...row("Region")}
                label={<FieldLabel htmlFor="bridge-region">Region</FieldLabel>}
              >
                <Select items={REGIONS} defaultValue="frankfurt">
                  <SelectTrigger id="bridge-region">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {REGIONS.map((region) => (
                        <SelectItem key={region.value} value={region.value}>
                          {region.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Row>
              <Row
                {...row("Environment")}
                label={
                  <FieldLabel id="bridge-environment">Environment</FieldLabel>
                }
              >
                <SegmentedControl
                  aria-labelledby="bridge-environment"
                  defaultValue="preview"
                  sx={styles.segments}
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
                label={<FieldLabel id="bridge-days">Days of logs</FieldLabel>}
                end={days}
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
              </Row>
              <Row
                {...row("Alerts")}
                label={<FieldLabel htmlFor="bridge-alerts">Alerts</FieldLabel>}
                end={
                  <Switch
                    id="bridge-alerts"
                    checked={alerts}
                    // The form's own rule: only a person turns the alerts off.
                    onCheckedChange={(checked, details) => {
                      if (details.source === "agent" && !checked)
                        details.cancel()
                      else setAlerts(checked)
                    }}
                  />
                }
              />
              <Row
                {...row("API token")}
                label={
                  <FieldLabel htmlFor="bridge-token">API token</FieldLabel>
                }
              >
                <Input
                  id="bridge-token"
                  type="password"
                  defaultValue="kui_live_5f3a9c"
                  autoComplete="off"
                />
              </Row>
            </FieldGroup>
          </CardContent>
          <CardFooter sx={styles.footer}>
            <span sx={styles.quiet} aria-live="polite">
              {deleted ? "Deleted (not really)." : "Nothing is saved."}
            </span>
            <Button
              type="button"
              variant="destructive"
              data-agent-confirm="Deletes the project and its files"
              onClick={() => setDeleted(true)}
            >
              Delete project
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>The agent</CardTitle>
            <CardDescription>
              Ask it for one of these. No model runs: the steps are fixed.
            </CardDescription>
            <CardAction>
              {working ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => stop.current()}
                >
                  Stop
                </Button>
              ) : (
                <Badge variant="secondary">
                  {staged ? "Waiting for you" : "Idle"}
                </Badge>
              )}
            </CardAction>
          </CardHeader>
          <CardContent sx={styles.panel}>
            <div sx={styles.rows} role="group" aria-label="Ask the agent">
              {REQUESTS.map((request) => (
                <button
                  key={request.text}
                  type="button"
                  aria-pressed={asked === request}
                  disabled={busy}
                  sx={[styles.row, styles.request]}
                  onClick={() => ask(request)}
                >
                  {request.text}
                  <span
                    sx={[
                      styles.chip,
                      styles.call,
                      asked === request && styles.chipOn,
                    ]}
                  >
                    {request.call}
                  </span>
                </button>
              ))}
            </div>

            <div sx={styles.work} aria-live="polite">
              {lines.length === 0 ? (
                <p sx={styles.quiet}>
                  Its steps show here as it takes them, and the control it is on
                  is ringed in the form.
                </p>
              ) : (
                <Trace>
                  {lines.map((line) => (
                    <Step key={line.text} {...line} />
                  ))}
                </Trace>
              )}
              {staged ? (
                <div sx={styles.answer}>
                  <Button type="button" size="sm" onClick={() => decide(true)}>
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
            </div>

            <div sx={styles.record}>
              <SegmentedControl
                aria-label="Show"
                value={view}
                onValueChange={setView}
                sx={styles.segments}
              >
                <SegmentedControlItem value="controls">
                  What it reads
                </SegmentedControlItem>
                <SegmentedControlItem value="changes">
                  What changed
                </SegmentedControlItem>
              </SegmentedControl>
              <div sx={styles.scroll}>
                <div
                  sx={styles.scrolled}
                  role="region"
                  aria-label={
                    view === "changes" ? "What changed" : "What it reads"
                  }
                  tabIndex={0}
                >
                  {view === "changes" ? (
                    <Changes changes={changes} />
                  ) : (
                    <Controls controls={controls} />
                  )}
                </div>
              </div>
            </div>
          </CardContent>
          <CardFooter sx={styles.footer}>
            <Button
              type="button"
              variant="outline"
              onClick={takeBack}
              disabled={
                busy || !standing.some((change) => change.source === "agent")
              }
            >
              Take back what it did
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={reset}
              disabled={working}
            >
              Reset
            </Button>
          </CardFooter>
        </Card>
      </div>

      <AlertDialog
        open={question !== null}
        onOpenChange={(open) => {
          if (!open) reply(false)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>The agent is asking</AlertDialogTitle>
            <AlertDialogDescription>
              {question}. This button is marked as needing a person, so the
              agent cannot answer for you.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => reply(false)}>
              No
            </AlertDialogCancel>
            <AlertDialogAction onClick={() => reply(true)}>
              Yes, let it
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

/** A control of the form: ringed while the agent is on it, marked while its value is the agent's. */
function Row({
  name,
  label,
  mark,
  here,
  end,
  children,
}: {
  name: string
  label: React.ReactNode
  mark?: string
  here: boolean
  /** At the end of the label's line. */
  end?: React.ReactNode
  children?: React.ReactNode
}) {
  return (
    <Field
      data-agent-here={here ? "" : undefined}
      data-row={name}
      sx={styles.field}
    >
      <div sx={styles.label}>
        {label}
        {mark ? <Badge variant="secondary">{mark}</Badge> : null}
        {end === undefined ? null : <span sx={styles.end}>{end}</span>}
      </div>
      {children}
    </Field>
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

/** `history()`, the newest first: each a sentence, the agent's marked, one taken back struck out. */
function Changes({ changes }: { changes: AgentChange[] }) {
  // A list opened to choose from is kept as well; what was chosen is what matters here.
  const shown = changes
    .filter(({ action }) => !/^(open|close)$/.test(action))
    .reverse()
  if (shown.length === 0)
    return (
      <p sx={styles.quiet}>
        Nothing yet. What you change is kept here too, and stays when the
        agent&apos;s changes are taken back.
      </p>
    )
  return (
    <ul sx={styles.rows}>
      {shown.map((change, index) => (
        <li key={shown.length - index} sx={styles.row}>
          <span
            sx={[styles.dot, change.source === "agent" && styles.dotAgent]}
            aria-hidden="true"
          />
          <span sx={[styles.text, change.undone && styles.undone]}>
            {change.text}
          </span>
        </li>
      ))}
    </ul>
  )
}

/** `snapshot()`: each control by its name and kind, with what the agent is told it holds. */
function Controls({ controls }: { controls: AgentComponent[] }) {
  return (
    <ul sx={styles.rows}>
      {controls.map((control) => (
        <li key={control.ref} sx={styles.row}>
          <span sx={styles.name}>{control.label}</span>
          <span sx={styles.kind}>{control.component}</span>
          <span sx={styles.chip}>{held(control)}</span>
        </li>
      ))}
    </ul>
  )
}
