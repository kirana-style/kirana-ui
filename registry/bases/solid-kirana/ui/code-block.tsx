import { For, createMemo, createSignal, onCleanup, omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { codeBlock } from "../../../styles/code-block.styles"
import { IconPlaceholder } from "./icon-placeholder"
import { visuallyHidden } from "../../../styles/visually-hidden.styles"
import { Button } from "./button"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import type { button } from "../../../styles/button.styles"
import { withDefaults } from "../../../lib/solid2/with-defaults"
import { useLabels } from "../../../lib/solid2/labels-provider"

function CodeBlock(props: {
  variant?: "default" | "destructive" | undefined
  size?: "default" | "sm" | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { variant: "default", size: "default" } as const,
    props
  )
  const rest = omit(local, "variant", "size", "class", "sx", "children")
  return (
    <div
      data-slot="code-block"
      data-variant={local.variant}
      data-size={local.size}
      {...rest}
      {...styleProps(local.class, codeBlock.root, local.sx)}
    >
      {local.children}
    </div>
  )
}

function CodeBlockActions(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="code-block-actions"
      {...rest}
      {...styleProps(local.class, codeBlock.actions, local.sx)}
    >
      {local.children}
    </div>
  )
}

function CodeBlockContent(props: {
  wrap?: boolean | undefined
  lineNumbers?: boolean | undefined
  startLine?: number | undefined
  /**
   * The code as text, numbered a line each: Svelte gives a component its children as a snippet,
   * which it cannot read, where React's and Vue's read their text children.
   */
  code?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { wrap: false, lineNumbers: false, startLine: 1 } as const,
    props
  )
  const rest = omit(
    local,
    "wrap",
    "lineNumbers",
    "startLine",
    "code",
    "class",
    "sx",
    "children"
  )
  const own = () =>
    styleProps(
      local.class,
      codeBlock.content,
      local.wrap && codeBlock.contentWrap,
      local.sx
    )
  const lines = createMemo(() =>
    local.lineNumbers && local.code !== undefined
      ? local.code.replace(/\n$/, "").split("\n")
      : undefined
  )
  return (
    <pre
      data-slot="code-block-content"
      data-wrap={local.wrap || undefined}
      data-numbered={local.lineNumbers || undefined}
      dir="ltr"
      tabindex="0"
      {...rest}
      class={own().class}
      style={{ ...own().style, "counter-reset": `line ${local.startLine - 1}` }}
    >
      <code data-slot="code-block-code" sx={codeBlock.code}>
        {lines() ? (
          <For each={lines()}>
            {(line) => <CodeBlockLine>{line || "\n"}</CodeBlockLine>}
          </For>
        ) : (
          <>{local.code !== undefined ? local.code : local.children}</>
        )}
      </code>
    </pre>
  )
}

type ButtonVariants = NonNullable<Parameters<typeof button>[0]>

function CodeBlockCopyButton(props: {
  /** The button's name, which a screen reader announces: "Copy". */
  copyLabel?: string | undefined
  /** Its name once the code is copied, also announced as it happens: "Copied". */
  copiedLabel?: string | undefined
  value: string
  variant?: ButtonVariants["variant"] | undefined
  size?: ButtonVariants["size"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults(
    { variant: "ghost", size: "icon-xs" } as const,
    props
  )
  const rest = omit(
    local,
    "copyLabel",
    "copiedLabel",
    "value",
    "variant",
    "size",
    "class",
    "sx"
  )
  const [copied, setCopied] = createSignal(false)
  let timeout: ReturnType<typeof setTimeout> | undefined
  onCleanup(() => clearTimeout(timeout))

  function copy() {
    navigator.clipboard
      .writeText(local.value)
      .then(() => {
        setCopied(true)
        clearTimeout(timeout)
        timeout = setTimeout(() => setCopied(false), 2000)
      })
      .catch(() => {})
  }
  const labels = useLabels("codeBlock")
  return (
    <>
      <Button
        data-slot="code-block-copy-button"
        data-copied={copied() || undefined}
        variant={local.variant}
        size={local.size}
        aria-label={
          copied()
            ? (local.copiedLabel ?? labels().copied)
            : (local.copyLabel ?? labels().copy)
        }
        class={local.class}
        sx={[codeBlock.copyButton, local.sx]}
        {...rest}
        onClick={copy}
      >
        {copied() ? (
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        ) : (
          <IconPlaceholder
            lucide="CopyIcon"
            tabler="IconCopy"
            hugeicons="Copy01Icon"
            phosphor="CopyIcon"
            remixicon="RiFileCopyLine"
          />
        )}
      </Button>
      <span aria-live="polite" sx={visuallyHidden}>
        {copied() ? (local.copiedLabel ?? labels().copied) : ""}
      </span>
    </>
  )
}

function CodeBlockFooter(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="code-block-footer"
      {...rest}
      {...styleProps(local.class, codeBlock.footer, local.sx)}
    >
      {local.children}
    </div>
  )
}

function CodeBlockHeader(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="code-block-header"
      {...rest}
      {...styleProps(local.class, codeBlock.header, local.sx)}
    >
      {local.children}
    </div>
  )
}

function CodeBlockLine(props: {
  variant?: "default" | "added" | "removed" | "highlighted" | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = withDefaults({ variant: "default" } as const, props)
  const rest = omit(local, "variant", "class", "sx", "children")
  return (
    <span
      data-slot="code-block-line"
      data-variant={local.variant}
      {...rest}
      {...styleProps(local.class, codeBlock.line, local.sx)}
    >
      <span data-slot="code-block-line-content" sx={codeBlock.lineContent}>
        {local.children ? local.children : "\n"}
      </span>
    </span>
  )
}

function CodeBlockTitle(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const local = props
  const rest = omit(props, "class", "sx", "children")
  return (
    <div
      data-slot="code-block-title"
      {...rest}
      {...styleProps(local.class, codeBlock.title, local.sx)}
    >
      {local.children}
    </div>
  )
}

export {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockFooter,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
}
