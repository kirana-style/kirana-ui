/**
 * TanStack Markdown on Solid: `<Markdown source={text} components={…} extensions={…} />`, React's
 * `<Markdown>{text}</Markdown>`, drawn from the framework-free tree (`lib/markdown-tree.ts`), since
 * the package has no Solid adapter. A page passes `components` to draw an element its own
 * way, each given the element's attributes, its children and the element itself (`node`).
 */
import type { MarkdownInput, RenderOptions } from "@tanstack/markdown"
import { For, Match, Switch, createMemo } from "solid-js"
import type { Component } from "solid-js"
import type { JSX } from "@solidjs/web"
import { Dynamic } from "@solidjs/web"

import { markdownTree } from "../markdown-tree"
import type { MarkdownElement, MarkdownTree } from "../markdown-tree"

// `any`: each component takes its own element's attributes.
// oxlint-disable-next-line no-explicit-any
export type MarkdownComponents = Partial<Record<string, Component<any>>>

/** A table cell's alignment arrives as `{ textAlign }`; Solid's `style` takes CSS names. */
function attributes(props: Record<string, unknown>) {
  const { style, ...rest } = props
  if (!style || typeof style !== "object") return props
  return {
    ...rest,
    style: Object.fromEntries(
      Object.entries(style).map(([key, value]) => [
        key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
        value,
      ])
    ),
  }
}

function MarkdownNode(props: {
  node: MarkdownTree
  components?: MarkdownComponents | undefined
}): JSX.Element {
  // Keyed: a node is one string or one element for as long as it is drawn (the tree is built
  // afresh as the source changes), so each branch is handed the value itself, and every read of
  // it is in JSX (Solid 2 warns of a read at the top of a flow callback, `STRICT_READ_UNTRACKED`).
  return (
    <Switch>
      <Match when={typeof props.node === "string" && props.node} keyed>
        {(text: string) => text}
      </Match>
      <Match
        when={typeof props.node === "object" ? props.node : undefined}
        keyed
      >
        {(element: MarkdownElement) => (
          <MarkdownElementNode node={element} components={props.components} />
        )}
      </Match>
    </Switch>
  )
}

function MarkdownElementNode(props: {
  node: MarkdownElement
  components?: MarkdownComponents | undefined
}): JSX.Element {
  const children = () => (
    <For each={props.node.children}>
      {(child) => <MarkdownNode node={child} components={props.components} />}
    </For>
  )
  return (
    <Switch
      fallback={
        <Dynamic component={props.node.tag} {...attributes(props.node.props)}>
          {props.node.children.length ? children() : undefined}
        </Dynamic>
      }
    >
      <Match when={props.components?.[props.node.tag]} keyed>
        {(custom: NonNullable<MarkdownComponents[string]>) => (
          <Dynamic component={custom} {...props.node.props} node={props.node}>
            {children()}
          </Dynamic>
        )}
      </Match>
      <Match when={props.node.html !== undefined}>
        <Dynamic
          component={props.node.tag}
          {...attributes(props.node.props)}
          innerHTML={props.node.html}
        />
      </Match>
    </Switch>
  )
}

export function Markdown(props: {
  source: MarkdownInput
  components?: MarkdownComponents | undefined
  extensions?: RenderOptions["extensions"] | undefined
  highlighter?: RenderOptions["highlighter"] | undefined
  allowHtml?: boolean | undefined
}) {
  const tree = createMemo(() =>
    markdownTree(props.source, {
      ...(props.extensions === undefined
        ? {}
        : { extensions: props.extensions }),
      ...(props.highlighter === undefined
        ? {}
        : { highlighter: props.highlighter }),
      allowHtml: props.allowHtml ?? false,
    })
  )
  return (
    <For each={tree()}>
      {(node) => <MarkdownNode node={node} components={props.components} />}
    </For>
  )
}
