/**
 * `<!-- ::preview item="button-demo" height="360" combinations="react/base,react/aria" -->`: the
 * docs registry's preview, with what this site's demos have beside it. `surface="true"` draws the
 * page under the demo in upstream's `bg-surface`, as its chat parts' previews have. A chat demo
 * (`runtimes`) is shown on the reader's chat runtime. A right-to-left demo (`direction="rtl"`) has
 * a bar over it, as upstream's: the language it is read in, and a note on the translations.
 */
import { useRef, useState } from "react"
import type { ComponentProps } from "react"
import { InformationCircleIcon } from "@hugeicons/core-free-icons"
import { usePage } from "@kirana-docs/react/document"
import { useDocs } from "@kirana-docs/react/provider"
import { css } from "@kirana-style/core"

import { Preview } from "@/components/docs/preview"
import { fontFamily, fontSize, lineHeight, spacing } from "@/design/tokens"
import { itemOn, useRuntime } from "@/lib/runtime"
import { LanguageSelector } from "@workspace/registry/bases/react-base/components/language-selector"
import type { Language } from "@workspace/registry/bases/react-base/components/language-selector"
import { Button } from "@workspace/registry/bases/react-base/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@workspace/registry/bases/react-base/ui/popover"
import { LANGUAGE_MESSAGE } from "@workspace/registry/core/preview"
import { Icon } from "@workspace/shell/icon"

import { RuntimePicker } from "./runtime"

const styles = {
  about: css({ marginInlineStart: "auto" }),
  aboutText: css({
    width: spacing[56],
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  }),
  // A comment over the code, written as the code is.
  comment: css({
    display: "block",
    fontFamily: fontFamily.mono,
    fontSize: "0.8125rem",
    lineHeight: "1.6",
  }),
  link: css({ textDecorationLine: "underline", textUnderlineOffset: "4px" }),
}

/** The language a right-to-left demo opens in; the next is sent to its frame, which stays. */
const OPENED: Language = "ar"

type Props = Pick<
  ComponentProps<typeof Preview>,
  "item" | "height" | "combinations" | "code" | "block" | "wide" | "caption"
> & {
  /** `ai-sdk,tanstack-ai`: a chat demo, whose TanStack AI twin is `<item>-tanstack-ai`. */
  runtimes?: string
  /** `rtl`: a right-to-left demo. */
  direction?: string
  /** `true`: upstream's `bg-surface` under the demo. */
  surface?: string
}

export function SitePreview({ runtimes, direction, surface, ...props }: Props) {
  const runtime = useRuntime()
  // On a component's page the runtime's switch is in the row of its bases (`variants.tsx`).
  const onVariant = usePage()?.variant !== undefined
  const item = props.item && runtimes ? itemOn(props.item, runtime) : props.item
  const rtl = direction === "rtl"
  const query = [
    rtl ? `lang=${OPENED}` : "",
    surface === "true" ? "surface=true" : "",
  ]
    .filter(Boolean)
    .join("&")
  // The page's width, which the framed demo's scripts are told; a block's frame is a desktop's
  // width itself.
  const [width] = useState(() =>
    typeof window === "undefined" ? undefined : window.innerWidth
  )
  const framedQuery =
    props.block === "true" || width === undefined
      ? undefined
      : `pagewidth=${width}`
  const frame = useRef<HTMLIFrameElement>(null)
  return (
    <Preview
      {...props}
      {...(item ? { item } : {})}
      {...(direction ? { direction } : {})}
      {...(framedQuery ? { framedQuery } : {})}
      query={query}
      frameRef={frame}
      beside={runtimes && !onVariant ? <RuntimePicker /> : null}
      bar={
        rtl ? (
          <LanguageBar
            onChoose={(language) =>
              frame.current?.contentWindow?.postMessage(
                { type: LANGUAGE_MESSAGE, language },
                "*"
              )
            }
          />
        ) : null
      }
      codeNote={rtl ? <RightToLeftNote /> : null}
    />
  )
}

function LanguageBar({ onChoose }: { onChoose: (language: Language) => void }) {
  const [language, setLanguage] = useState<Language>(OPENED)
  return (
    <>
      <LanguageSelector
        value={language}
        onValueChange={(next) => {
          setLanguage(next)
          onChoose(next)
        }}
      />
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              sx={styles.about}
              aria-label="About the translations"
            />
          }
        >
          <Icon icon={InformationCircleIcon} />
        </PopoverTrigger>
        <PopoverContent side="bottom" align="end" sx={styles.aboutText}>
          The translations are shadcn/ui's, made with AI for demonstration: not
          perfect, and they may contain errors.
        </PopoverContent>
      </Popover>
    </>
  )
}

/** Why a right-to-left demo's code sets its own direction. */
function RightToLeftNote() {
  const { Link } = useDocs()
  return (
    <span sx={styles.comment}>
      {
        "// This example sets `dir` and its language itself, because this site does not read right to left. In your application, set `dir` on <html>: see "
      }
      <Link href="/docs/design-system/rtl" sx={styles.link}>
        Right to left
      </Link>
      .
    </span>
  )
}
