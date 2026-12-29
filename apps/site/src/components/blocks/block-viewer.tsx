/**
 * One block on the blocks page, as upstream's `BlockViewer`: a toolbar (Preview or Code, the
 * block's description, the frame's width, open in a new tab, reload, the install command; the
 * framework and base are the page's, `BlocksCombination`), then the block live in a frame the reader can resize, or its code. The frame
 * is the block's own preview page (`/preview/<framework>/<base>/<name>`, the block alone at one
 * combination, in the reader's design, which `setDesign` messages to it), created once the page has
 * hydrated so it loads once, and lazily, below the fold. Below `lg` the toolbar keeps the title and
 * the frame shows at the page's width, where upstream shows a screenshot.
 */
import * as React from "react"
import { css } from "@kirana-style/core"
import {
  CommandLineIcon,
  ComputerIcon,
  LinkSquare02Icon,
  RefreshIcon,
  SmartPhone01Icon,
  Tablet01Icon,
} from "@hugeicons/core-free-icons"
import { field, RIM, wayOf, corner } from "@/design/kit/bloom"

import { BlockCode } from "@/components/blocks/block-code"
import { useCombination } from "@kirana-docs/react/components"
import { CombinationPicker } from "@/components/docs/preview"
import type { Block } from "@workspace/registry/blocks"
import type { Sx } from "@workspace/registry/lib/sx"
import {
  breakpoint,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  space,
} from "@workspace/registry/core/scales"
import { theme, radius } from "@workspace/registry/core/tokens"
import { Button } from "@workspace/registry/bases/react-base/ui/button"
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@workspace/registry/bases/react-base/ui/tabs"
import { CopyMark, useCopied } from "@/design/kit/copy-mark"
import { Icon } from "@workspace/shell/icon"

import blockNames from "virtual:block-names"

import { frameQuery } from "@/lib/page-design"
import { defaultOf, VARIANTS } from "@/lib/variants"

/**
 * The frameworks and bases the site documents (`lib/variants.ts`); a block not on the chosen one
 * yet shows React's Base UI.
 */
const COMBINATIONS = VARIANTS.map((variant) => variant.id)
/** Shown while the reader has chosen none: React's Base UI. */
const DEFAULT = defaultOf(COMBINATIONS)!

/** Upstream's widths: desktop, tablet and phone, as shares of the frame's room. */
const WIDTHS = [
  { value: 100, label: "Desktop", icon: ComputerIcon },
  { value: 60, label: "Tablet", icon: Tablet01Icon },
  { value: 30, label: "Mobile", icon: SmartPhone01Icon },
] as const

const subscribeNever = () => () => {}
const isClient = () => true
const isServer = () => false

const styles = {
  root: css({
    display: "flex",
    flexDirection: "column",
    gap: space[4],
    minWidth: 0,
    scrollMarginTop: space[24],
  }),
  toolbar: css({
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: space[2],
    paddingInline: space[2],
  }),
  title: css({
    flex: { base: "1 1 auto", [breakpoint.lg]: "0 1 auto" },
    minWidth: 0,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
    fontWeight: fontWeight.medium,
    color: theme.foreground,
    textUnderlineOffset: "2px",
    textDecorationLine: { base: "none", ":hover": "underline" },
  }),
  name: css({
    fontFamily: fontFamily.mono,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    color: theme.mutedForeground,
    display: { [breakpoint.lg]: "none" },
  }),
  end: css({
    display: { base: "none", [breakpoint.lg]: "flex" },
    alignItems: "center",
    gap: space[2],
    marginInlineStart: "auto",
  }),
  wide: css({ display: { base: "none", [breakpoint.lg]: "flex" } }),
  // The width buttons, the new tab and the reload, in one bordered group.
  group: css({
    display: "flex",
    alignItems: "center",
    gap: space[1],
    height: space[8],
    padding: "3px",
    borderRadius: radius.md,
    borderWidth: "1px",
    borderStyle: "solid",
    borderColor: theme.border,
  }),
  groupButton: css({ width: space[6], height: space[6], minWidth: 0 }),
  rule: css({
    width: "1px",
    height: space[4],
    marginInline: space[1],
    backgroundColor: theme.border,
  }),
  command: css({ fontFamily: fontFamily.mono }),
  // The stage: a dotted ground under the frame, as upstream's `radial-gradient` grid.
  // The preview's ground: a field in the block's own colourway, with the preview on a pane.
  stage: css({
    position: "relative",
    isolation: "isolate",
    overflow: "hidden",
    display: "flex",
    height: { [breakpoint.lg]: "calc(var(--block-height) + 3.5rem)" },
    padding: { base: space[3], [breakpoint.lg]: "1.75rem" },
    paddingInlineEnd: { [breakpoint.lg]: space[4] },
    borderRadius: { base: corner(1.25), [breakpoint.md]: corner(1.5) },
  }),
  frameBox: css({
    position: "relative",
    flexShrink: 0,
    overflow: "hidden",
    height: { base: "36rem", [breakpoint.lg]: "100%" },
    borderRadius: corner(0.875),
    backgroundColor: theme.background,
    boxShadow: RIM,
  }),
  frame: css({ display: "block", width: "100%", height: "100%", border: 0 }),
  // The handle on the frame's edge: drag to resize, as upstream's `ResizableHandle`.
  handle: css({
    display: { base: "none", [breakpoint.lg]: "block" },
    position: "relative",
    flexShrink: 0,
    width: space[3],
    cursor: "ew-resize",
    touchAction: "none",
    "::after": {
      content: "''",
      position: "absolute",
      top: "50%",
      insetInlineEnd: 0,
      width: "6px",
      height: { base: space[8], ":hover": space[10] },
      translate: "0 -50%",
      borderRadius: radius.full,
      backgroundColor: theme.border,
      transitionProperty: "height",
      transitionDuration: "150ms",
    },
  }),
  // While dragging, the frame takes no pointer, or it would swallow the moves.
  dragging: css({ pointerEvents: "none" }),
}

function CopyCommand({ name }: { name: string }) {
  const [copied, copy] = useCopied(1500)
  const command = `npx kirana-style ui add ${name}`
  return (
    <Button
      variant="outline"
      size="sm"
      sx={styles.command}
      aria-label={copied ? "Copied" : `Copy the command: ${command}`}
      onClick={() => copy(command)}
    >
      <CopyMark copied={copied} icon={CommandLineIcon} size="1rem" />
      {command}
    </Button>
  )
}

/**
 * The framework and base every block shows, at the end of the categories' row, as the charts page
 * has it in its types' row.
 */
export function BlocksCombination({ sx }: { sx?: Sx }) {
  const { available, current, choose } = useCombination(COMBINATIONS)
  return (
    <CombinationPicker
      available={available}
      current={current}
      onChoose={choose}
      label="Framework and base"
      sx={sx}
    />
  )
}

export function BlockViewer({ block }: { block: Block }) {
  const { current } = useCombination(COMBINATIONS)
  const chosen = current?.id ?? DEFAULT
  // A block a framework doesn't have yet shows on React's first base.
  const combination = blockNames[chosen]?.includes(block.name)
    ? chosen
    : DEFAULT
  const hydrated = React.useSyncExternalStore(
    subscribeNever,
    isClient,
    isServer
  )
  const [view, setView] = React.useState<"preview" | "code">("preview")
  const [width, setWidth] = React.useState(100)
  const [reload, setReload] = React.useState(0)
  const [dragging, setDragging] = React.useState(false)
  const stage = React.useRef<HTMLDivElement>(null)
  // The page's own design (its green) while the reader has none saved, once hydrated.
  const query = hydrated ? frameQuery() : ""
  const src = `/preview/${combination}/${block.name}${query ? `?${query}` : ""}`

  const drag = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = stage.current?.getBoundingClientRect()
    if (!box) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const move = (moved: PointerEvent) => {
      const across = rtl ? box.right - moved.clientX : moved.clientX - box.left
      setWidth(Math.min(100, Math.max(30, (across / box.width) * 100)))
    }
    const stop = () => {
      setDragging(false)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", stop)
    }
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", stop)
  }

  return (
    <section
      id={block.name}
      sx={styles.root}
      aria-label={block.title}
      style={
        { "--block-height": block.height ?? "930px" } as React.CSSProperties
      }
    >
      <div sx={styles.toolbar}>
        <Tabs
          value={view}
          onValueChange={(next) => setView(next as "preview" | "code")}
          sx={styles.wide}
        >
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
        </Tabs>
        <a href={`#${block.name}`} sx={styles.title}>
          {block.description.replace(/\.$/, "")}
        </a>
        <span sx={styles.name}>{block.name}</span>
        <div sx={styles.end}>
          <div sx={styles.group}>
            {WIDTHS.map((option) => (
              <Button
                key={option.value}
                variant="ghost"
                size="icon-xs"
                sx={styles.groupButton}
                title={option.label}
                aria-label={option.label}
                aria-pressed={Math.round(width) === option.value}
                onClick={() => {
                  setView("preview")
                  setWidth(option.value)
                }}
              >
                <Icon icon={option.icon} />
              </Button>
            ))}
            <span sx={styles.rule} />
            <Button
              variant="ghost"
              size="icon-xs"
              sx={styles.groupButton}
              title="Open in New Tab"
              aria-label="Open in New Tab"
              render={<a href={src} target="_blank" rel="noreferrer" />}
              nativeButton={false}
            >
              <Icon icon={LinkSquare02Icon} />
            </Button>
            <span sx={styles.rule} />
            <Button
              variant="ghost"
              size="icon-xs"
              sx={styles.groupButton}
              title="Refresh Preview"
              aria-label="Refresh Preview"
              onClick={() => setReload((count) => count + 1)}
            >
              <Icon icon={RefreshIcon} />
            </Button>
          </div>
          <CopyCommand name={block.name} />
        </div>
      </div>
      {view === "code" ? (
        <BlockCode name={block.name} combination={combination} />
      ) : (
        <div ref={stage} sx={[field.base, wayOf(block.name), styles.stage]}>
          <div sx={styles.frameBox} style={{ width: `${width}%` }}>
            {hydrated ? (
              <iframe
                key={`${combination}-${reload}`}
                title={`${block.title} preview`}
                src={src}
                loading="lazy"
                sx={[styles.frame, dragging && styles.dragging]}
              />
            ) : null}
          </div>
          <div
            sx={styles.handle}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize the preview"
            aria-valuemin={30}
            aria-valuemax={100}
            aria-valuenow={Math.round(width)}
            tabIndex={0}
            onPointerDown={drag}
            onKeyDown={(event) => {
              const step =
                event.key === "ArrowLeft"
                  ? -5
                  : event.key === "ArrowRight"
                    ? 5
                    : 0
              if (!step) return
              event.preventDefault()
              setWidth((value) => Math.min(100, Math.max(30, value + step)))
            }}
          />
        </div>
      )}
    </section>
  )
}
