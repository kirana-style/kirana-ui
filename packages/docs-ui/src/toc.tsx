/**
 * "On this page". The active entry is the last heading to have crossed near the
 * top of the viewport, so it follows reading position; a mark in the section's
 * colourway slides from entry to entry. Server-rendered with nothing active.
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { css } from "@kirana-style/core"

import type { PageHeading } from "@workspace/docs-core/types.ts"
import {
  duration,
  fontSize,
  fontWeight,
  theme,
  lineHeight,
  reduced,
  slide,
  spacing,
} from "./tokens.ts"
import { field, corner } from "./kit/bloom.ts"
import type { Colourway } from "./kit/bloom.ts"

const styles = {
  nav: css({ display: "grid", gap: spacing[3] }),
  label: css({
    display: "flex",
    alignItems: "center",
    gap: spacing["1.5"],
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
    fontWeight: fontWeight.medium,
    color: theme.mutedForeground,
  }),
  // A plain list; a small field slides to the heading you are reading.
  list: css({ position: "relative", display: "grid" }),
  // The mark that slides to the heading you are reading: a small field, the site's one ornament.
  // Placed by its `translate` (the entry's middle, measured); it moves by transition once it has
  // been drawn somewhere, so its first place is not slid into.
  marker: css({
    position: "absolute",
    insetBlockStart: "-0.25rem",
    insetInlineStart: 0,
    width: "0.5rem",
    height: "0.5rem",
    borderRadius: corner(0.1875),
    opacity: { base: 0, "[data-shown]": 1 },
    transitionProperty: { base: "none", "[data-placed]": "translate" },
    transitionDuration: { base: "350ms", [reduced]: "0s" },
    transitionTimingFunction: slide,
  }),
  link: css({
    display: "block",
    paddingBlock: "0.3rem",
    paddingInlineStart: spacing[4],
    fontSize: "0.8125rem",
    lineHeight: "1.25rem",
    textDecorationLine: "none",
    color: {
      base: theme.mutedForeground,
      ":hover": theme.foreground,
      '[data-active="true"]': theme.foreground,
    },
    transitionProperty: "color",
    transitionDuration: duration[150],
  }),
  nested: css({ paddingInlineStart: spacing[7] }),
}

export function TableOfContents({
  headings,
  way = "dawn",
}: {
  headings: readonly PageHeading[]
  /** The colourway of the mark: in the docs, the page's section's. */
  way?: Colourway
}) {
  const [active, setActive] = useState<string>()
  const list = useRef<HTMLDivElement>(null)
  const marker = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null)
    if (elements.length === 0) return
    const update = () => {
      const bottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4
      const crossed = elements.filter(
        (element) => element.getBoundingClientRect().top < 120
      )
      setActive(bottom ? elements.at(-1)?.id : crossed.at(-1)?.id)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [headings])

  // The mark to the active entry's middle, and again when the list's lines rewrap.
  useLayoutEffect(() => {
    const root = list.current
    const mark = marker.current
    if (!root || !mark) return
    const place = () => {
      const entry = active
        ? root.querySelector<HTMLElement>(
            `[data-heading="${CSS.escape(active)}"]`
          )
        : null
      if (!entry) {
        delete mark.dataset.shown
        delete mark.dataset.placed
        return
      }
      mark.style.translate = `0 ${entry.offsetTop + entry.offsetHeight / 2}px`
      if (mark.dataset.placed === undefined) {
        mark.dataset.shown = ""
        // Drawn at its first place before it may slide from there.
        void mark.offsetWidth
        mark.dataset.placed = ""
      }
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(root)
    return () => observer.disconnect()
  }, [active])

  if (headings.length === 0) return null

  return (
    <nav sx={styles.nav} aria-label="On this page">
      <p sx={styles.label}>On this page</p>
      <div ref={list} sx={styles.list}>
        <span
          ref={marker}
          aria-hidden="true"
          sx={[field.base, field[way], styles.marker]}
        />
        {headings.map((heading) => (
          <a
            key={heading.id}
            href={`#${heading.id}`}
            sx={[styles.link, heading.level > 2 ? styles.nested : null]}
            data-heading={heading.id}
            data-active={heading.id === active ? "true" : undefined}
          >
            {heading.text}
          </a>
        ))}
      </div>
    </nav>
  )
}
