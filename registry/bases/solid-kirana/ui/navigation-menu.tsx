import { omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import { NavigationMenu as NavigationMenuPrimitive } from "@kirana-ui/solid/navigation-menu"
import type { JSX } from "@solidjs/web"
import type { Sx } from "@kirana-style/core"
import { asRender } from "../../../lib/solid2/element"
import type { AsChild } from "../../../lib/solid2/element"
import { navigationMenu } from "../../../styles/navigation-menu.styles"
import { IconPlaceholder } from "./icon-placeholder"

/**
 * Kirana Primitives' navigation menu, drawn as Base UI's: the bar, and below it a portal holding the
 * positioner, the popup and its viewport, which the open item's content is drawn in. The rest
 * (`value`, `defaultValue`, `delay`, `closeDelay`, `orientation`) goes to Kirana Primitives' root;
 * `onValueChange` is given Ark UI's details, `{ value }`, the open item's (`""` for none).
 */
function NavigationMenu(props: {
  align?: "start" | "center" | "end" | undefined
  onValueChange?: ((details: { value: string }) => void) | undefined
  class?: string | undefined
  sx?: Sx | undefined
  /** Merged over the popup's own style, on the popup the open content is shown in. */
  popupSx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(
    props,
    "align",
    "onValueChange",
    "class",
    "sx",
    "popupSx",
    "children"
  )
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      {...rest}
      onValueChange={(value) =>
        props.onValueChange?.({ value: value == null ? "" : String(value) })
      }
      {...styleProps(props.class, navigationMenu.root, props.sx)}
    >
      {props.children}
      <NavigationMenuPrimitive.Portal>
        <NavigationMenuPrimitive.Positioner
          side="bottom"
          sideOffset={8}
          align={props.align ?? "start"}
          alignOffset={0}
          {...styleProps(navigationMenu.positioner)}
        >
          <NavigationMenuPrimitive.Popup
            {...styleProps(navigationMenu.popup, props.popupSx)}
          >
            <NavigationMenuPrimitive.Viewport
              {...styleProps(navigationMenu.viewport)}
            />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </NavigationMenuPrimitive.Portal>
    </NavigationMenuPrimitive.Root>
  )
}

function NavigationMenuContent(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  // Drawn in the viewport every item shares.
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      {...rest}
      {...styleProps(props.class, navigationMenu.content, props.sx)}
    >
      {props.children}
    </NavigationMenuPrimitive.Content>
  )
}

function NavigationMenuIndicator(props: {
  asChild?: AsChild<"span"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx")
  // Base UI's `Icon`, which upstream's indicator draws: a mark on the open item's trigger.
  return (
    <NavigationMenuPrimitive.Icon
      data-slot="navigation-menu-indicator"
      {...rest}
      {...styleProps(props.class, navigationMenu.indicator, props.sx)}
      render={asRender(props.asChild)}
    >
      <div sx={navigationMenu.arrow} />
    </NavigationMenuPrimitive.Icon>
  )
}

function NavigationMenuItem(props: {
  /** Base UI's `value` is optional: one is made when it is not given. */
  value?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <NavigationMenuPrimitive.Item
      data-slot="navigation-menu-item"
      {...rest}
      {...styleProps(props.class, navigationMenu.item, props.sx)}
    >
      {props.children}
    </NavigationMenuPrimitive.Item>
  )
}

function NavigationMenuLink(props: {
  /** Base UI's: the current page's link. */
  active?: boolean | undefined
  asChild?: AsChild<"a"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "active", "class", "sx", "children")
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      active={props.active ?? false}
      {...rest}
      {...styleProps(props.class, navigationMenu.link, props.sx)}
      render={asRender(props.asChild)}
    >
      {props.children}
    </NavigationMenuPrimitive.Link>
  )
}

function NavigationMenuList(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "class", "sx", "children")
  return (
    <NavigationMenuPrimitive.List
      data-slot="navigation-menu-list"
      {...rest}
      {...styleProps(props.class, navigationMenu.list, props.sx)}
    >
      {props.children}
    </NavigationMenuPrimitive.List>
  )
}

function NavigationMenuTrigger(props: {
  asChild?: AsChild<"button"> | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "asChild", "class", "sx", "children")
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      {...rest}
      {...styleProps(props.class, navigationMenu.trigger, props.sx)}
      render={asRender(props.asChild)}
    >
      {props.children}
      <IconPlaceholder
        lucide="ChevronDownIcon"
        tabler="IconChevronDown"
        hugeicons="ArrowDown01Icon"
        phosphor="CaretDownIcon"
        remixicon="RiArrowDownSLine"
        aria-hidden="true"
        {...styleProps(navigationMenu.triggerIcon)}
      />
    </NavigationMenuPrimitive.Trigger>
  )
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
}
export const navigationMenuTriggerStyle = navigationMenu.triggerLook
