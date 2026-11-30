/**
 * A ui-sdk part rendered under the registry's slot, for Vue. ui-sdk writes its own `data-slot` on
 * every part over the caller's (LF-023); its `render` slot hands the part's attributes to an element
 * of the caller's, which can name its own. So `UisdkPart` renders `part` through that slot: as
 * `tag` (the element Base UI's part renders) under `name`, or a slot the caller hands it
 * (`data-slot`, as a menubar names its menus' parts), or, with `asChild` (the Ark UI parts' prop),
 * as the caller's own element with the part's attributes merged in.
 */
import {
  cloneVNode,
  Comment,
  defineComponent,
  Fragment,
  h,
  mergeProps,
  Text,
} from "vue"
import type { Component, PropType, VNode } from "vue"

/**
 * The first element among a slot's nodes, as Ark UI's `as-child` takes it: a slot passed on (a
 * part's `<slot />`) arrives as a fragment, read through; text and comments are skipped.
 */
function firstElement(nodes: VNode[]): VNode | undefined {
  for (const node of nodes) {
    if (node.type === Comment || node.type === Text) continue
    if (node.type === Fragment)
      return Array.isArray(node.children)
        ? firstElement(node.children as VNode[])
        : undefined
    return node
  }
  return undefined
}

/**
 * A component's first element: its `$el` when it is one, else the first after its anchor (a
 * fragment's, which a template comment before the root makes of it in development). A node is
 * read the same way. The DOM's `Element`, which this module's `Element` component shadows.
 */
export function elementOf(target: unknown): globalThis.Element | null {
  const isElement = (node: unknown): node is globalThis.Element =>
    node instanceof globalThis.Element
  if (target === null || target === undefined || isElement(target))
    return target ?? null
  let node =
    target instanceof Node
      ? target
      : ((target as { $el?: Node | null }).$el ?? null)
  while (node && !isElement(node)) node = node.nextSibling
  return node
}

/** `node` with `extra` after its own children: an element's list, or a component's default slot. */
function withChildren(node: VNode, extra: VNode[]): VNode {
  const children = node.children
  if (children && typeof children === "object" && !Array.isArray(children)) {
    const named = children as Record<string, unknown>
    const own = named.default as (() => VNode[]) | undefined
    return h(node.type as Component, node.props, {
      ...named,
      default: () => [...(own?.() ?? []), ...extra],
    })
  }
  const list = Array.isArray(children)
    ? (children as VNode[])
    : children
      ? [children as unknown as VNode]
      : []
  return h(node.type as Component, node.props, [...list, ...extra])
}

type Ref = (target: unknown) => void
type Hook = (vnode: { el: unknown }) => void
type Hooks = {
  onVnodeMounted?: Hook
  onVnodeUpdated?: Hook
  onVnodeUnmounted?: Hook
}
const elementHooks = new WeakMap<Hook, Hooks>()
/**
 * ui-sdk's vnode hooks, given the element of a component child. ui-sdk binds a part to the node
 * its `render` slot returns through these hooks, reading the vnode's `el`: a component's is its
 * element only when its root is one, and an anchor when it is a fragment, which ui-sdk skips,
 * leaving the part with no element (LF-048). One set per part, so Vue keeps the same hooks.
 */
function toElementHooks(own: Hooks): Hooks {
  const mounted = own.onVnodeMounted
  if (typeof mounted !== "function") return {}
  let wrapped = elementHooks.get(mounted)
  if (!wrapped) {
    let bound: globalThis.Element | null = null
    const bind = (hook?: Hook) => (vnode: { el: unknown }) => {
      bound = elementOf(vnode.el)
      hook?.({ el: bound })
    }
    wrapped = {
      onVnodeMounted: bind(mounted),
      onVnodeUpdated: bind(own.onVnodeUpdated),
      // The anchor has left the document by now: the element it was bound to.
      onVnodeUnmounted: () => {
        own.onVnodeUnmounted?.({ el: bound })
        bound = null
      },
    }
    elementHooks.set(mounted, wrapped)
  }
  return wrapped
}

/**
 * A component child under a node of its own, which carries no `data-slot`: ui-sdk also sets its
 * ref on the returned node named as its part, and a ref on a component is its instance, whose
 * `$el` it reads as the element (LF-026, LF-048). The hooks above bind it instead.
 */
const Child = (_: unknown, { slots }: { slots: { default?: () => VNode[] } }) =>
  slots.default?.()[0]

export const UisdkPart = defineComponent({
  name: "UisdkPart",
  inheritAttrs: false,
  props: {
    /** The ui-sdk part (`Separator`, `CheckboxIndicator` …). */
    part: { type: [Object, Function] as PropType<Component>, required: true },
    /**
     * The registry's slot, shadcn/ui's name, which the styles read. Not `name`, which a caller's
     * form field passes on to the part (a combobox's input, a checkbox).
     */
    slotName: { type: String, required: true },
    /** The element it renders, as Base UI's part renders it. */
    tag: { type: String, default: "div" },
    /** Its child as its element (Ark UI's `as-child`). */
    asChild: { type: Boolean, default: false },
    /**
     * Told the part's element as ui-sdk attaches it (a modal's content, whose animations end as it
     * closes): the component's `$el` can be an anchor, where ui-sdk renders a fragment.
     */
    element: {
      type: Function as PropType<(el: globalThis.Element | null) => void>,
      default: undefined,
    },
  },
  setup(props, { attrs, slots }) {
    // `element` told through a ref of the wrapper's own, which ui-sdk's is merged with.
    const tell: Ref = (target) => props.element?.(elementOf(target))
    const telling = () => (props.element ? tell : undefined)
    return () => {
      const slot =
        typeof attrs["data-slot"] === "string"
          ? attrs["data-slot"]
          : props.slotName
      return h(props.part, attrs, {
        ...slots,
        render: ({
          props: own,
          children,
        }: {
          props: Record<string, unknown>
          children: Component
        }) => {
          if (props.asChild) {
            const child = firstElement(slots.default?.() ?? [])
            // A child that names its own slot keeps it, as its props win on Base UI's part.
            if (child) {
              const component = typeof child.type !== "string"
              const merged = mergeProps(
                component ? { ...own, ...toElementHooks(own as Hooks) } : own,
                {
                  ref: telling(),
                  "data-slot": child.props?.["data-slot"] ?? slot,
                }
              )
              // The `after` slot goes inside the child, after its own children, as the part's
              // children go inside Base UI's `render` element (a combobox trigger's chevron).
              const node = slots.after
                ? withChildren(cloneVNode(child, merged), slots.after())
                : cloneVNode(child, merged)
              return component
                ? h(Child, null, { default: () => [node] })
                : node
            }
          }
          return h(
            props.tag,
            { ...own, ref: telling(), "data-slot": slot },
            h(children)
          )
        },
      })
    }
  },
})

/**
 * A plain element with Ark UI's `as-child`, for the parts on no ui-sdk part (Button, Badge, Item …),
 * where Vue's Ark UI parts render Ark's factory (`ark.button`): `as` (`div` by default), or its
 * child with the attributes merged in.
 */
export const Element = defineComponent({
  name: "UisdkElement",
  inheritAttrs: false,
  props: {
    as: { type: String, default: "div" },
    asChild: { type: Boolean, default: false },
  },
  setup(props, { attrs, slots }) {
    return () => {
      if (props.asChild) {
        const child = firstElement(slots.default?.() ?? [])
        // A child that names its own slot keeps it (Pagination's link inside a Button).
        if (child) {
          const { "data-slot": slot, ...rest } = attrs
          return cloneVNode(
            child,
            child.props?.["data-slot"] === undefined
              ? { ...rest, "data-slot": slot }
              : rest
          )
        }
      }
      return h(props.as, attrs, slots.default?.())
    }
  },
})

/**
 * Where a ui-sdk popup renders: the document's body, as Base UI's portal (and the Ark UI parts'
 * `Teleport`) puts it, so it inherits the page's text styles rather than its trigger's
 * surroundings'. Nothing on the server, where no popup is open.
 */
export function popupContainer(): HTMLElement | undefined {
  return typeof document === "undefined" ? undefined : document.body
}

/** Base UI's sides: the physical four and the logical two, which ui-sdk names `start` and `end`. */
export type BaseSide =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "inline-start"
  | "inline-end"

/** A Base UI side as ui-sdk's: `inline-start` and `inline-end` are its `start` and `end`. */
export function sideOf(side: BaseSide | undefined) {
  return side === "inline-start"
    ? "start"
    : side === "inline-end"
      ? "end"
      : side
}

/**
 * Cancels the animations a scroll drives inside `el` (a scroll fade's), as a popup starts to close.
 * ui-sdk ends a popup's exit once every animation in its subtree has finished, and one a scroll
 * drives never does: Firefox reports its end in milliseconds (181 s for a scroll fade), so the
 * closed popup's invisible layer stays over the page that long (LF-024). The content unmounts once
 * closed, so the next open starts them again.
 */
export function endScrollAnimations(el: Element | null | undefined) {
  if (!el) return
  for (const animation of el.getAnimations({ subtree: true })) {
    if (animation.timeline && animation.timeline !== document.timeline)
      animation.cancel()
  }
}
