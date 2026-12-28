import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  mergeProps,
  onCleanup,
  splitProps,
  useContext,
} from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import {
  MenuCheckboxItem,
  MenuContent,
  MenuContextTrigger,
  MenuItem,
  MenuItemGroup,
  MenuItemGroupLabel,
  MenuItemIndicator,
  MenuPositioner,
  MenuRadioItem,
  MenuRadioItemGroup,
  MenuRoot,
  MenuSeparator,
  MenuTriggerItem,
  useLocaleContext,
  useMenuContext,
} from "@ark-ui/solid"
import { pointPositioning, positioning as place } from "../../../lib/placement"
import { IconPlaceholder } from "./icon-placeholder"
import {
  menuCheckableRowPadding,
  menuLabel,
  menuLabelWeight,
  menuPositioner,
  menuRowBase,
  menuRowDestructive,
  menuRowPadding,
  menuSeparator,
  menuShortcut,
  menuSurface,
} from "../../../styles/menu.styles"
import { contextMenu } from "../../../styles/context-menu.styles"
import { Portal } from "solid-js/web"
import { popupMotion } from "../../../styles/overlay.styles"
import type { JSX } from "solid-js"
import type { Sx } from "@kirana-style/core"
import type {
  MenuCheckboxItemProps,
  MenuItemGroupLabelProps,
  MenuItemGroupProps,
  MenuItemProps,
  MenuRadioItemGroupProps,
  MenuRadioItemProps,
  MenuRootProps,
  MenuTriggerItemProps,
} from "@ark-ui/solid"
import type { PlacementProps } from "../../../lib/placement"

/** The content's placement, which it hands to its root (`lib/placement.ts`). */
const PlacementContext = createContext<(placement: PlacementProps) => void>()

/** What a submenu's content shares with its root: its element, which the content sets. */
type SubmenuContent = { element: HTMLElement | null }

/** What a submenu's root hands down to its content (`submenuInitialFocus`). */
const SubmenuContext = createContext<SubmenuContent>()

function ContextMenu(props: {
  /** Ark's own placement, over what the content asks for. */
  positioning?: MenuRootProps["positioning"] | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
  sx?: Sx | undefined
  class?: string | undefined
}) {
  const [local, rest] = splitProps(props, [
    "positioning",
    "children",
    "sx",
    "class",
  ])
  // It renders no element: what a caller passes (`v-model:open` …) goes to Ark's root.

  // The content's `side`, `align` and offsets (Base UI's), placed from here as Ark places a popup.
  const [placement, setPlacement] = createSignal<PlacementProps>({})
  const locale = useLocaleContext()
  const resolved = createMemo(() => ({
    ...pointPositioning(placement(), { rtl: locale?.()?.dir === "rtl" }),
    ...local.positioning,
  }))
  return (
    <PlacementContext.Provider value={setPlacement}>
      <MenuRoot
        lazyMount
        unmountOnExit
        loopFocus
        positioning={resolved()}
        {...rest}
      >
        {local.children}
      </MenuRoot>
    </PlacementContext.Provider>
  )
}

function ContextMenuCheckboxItem(props: {
  value?: string | undefined
  defaultChecked?: boolean | undefined
  inset?: boolean | undefined
  /** Controlled with `onCheckedChange`, or `defaultChecked` for an item that keeps its own, as Base UI's. */
  checked?: boolean | null | undefined
  /** Ark's change, as a details object: `{ checked }`. */
  onCheckedChange?: ((details: { checked: boolean }) => void) | undefined
  asChild?: MenuCheckboxItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps(
      { defaultChecked: false, inset: false, checked: null } as const,
      props
    ),
    [
      "value",
      "defaultChecked",
      "inset",
      "checked",
      "onCheckedChange",
      "asChild",
      "class",
      "sx",
      "children",
    ]
  )
  // The item's own state while the caller keeps none (`checked` is `null` then: a boolean would
  // read an absent one as `false`).
  const [own, setOwn] = createSignal(local.defaultChecked)
  // Ark names every item with `value`, which its select events report; one without it gets its own.
  const id = createUniqueId()
  return (
    <MenuCheckboxItem
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="context-menu-checkbox-item"
      closeOnSelect={false}
      value={local.value ?? id}
      checked={local.checked ?? own()}
      onCheckedChange={(next: boolean) => (
        setOwn(next),
        local.onCheckedChange?.({ checked: next })
      )}
      data-inset={local.inset || undefined}
      {...rest}
      {...styleProps(
        local.class,
        menuRowBase,
        menuCheckableRowPadding,
        contextMenu.checkableRow,
        local.sx
      )}
    >
      <span sx={contextMenu.indicator}>
        <MenuItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </MenuItemIndicator>
      </span>
      {local.children}
    </MenuCheckboxItem>
  )
}

function ContextMenuContent(props: {
  // Declared here, not imported: Vue resolves an imported props type through TypeScript's
  // JavaScript API, which TypeScript 7 does not have.
  side?:
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "inline-start"
    | "inline-end"
    | undefined
  sideOffset?: number | undefined
  align?: "start" | "center" | "end" | undefined
  alignOffset?: number | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps(
      { side: "right", sideOffset: 0, align: "start", alignOffset: 4 } as const,
      props
    ),
    ["side", "sideOffset", "align", "alignOffset", "class", "sx", "children"]
  )
  // Base UI's placement, which the root places the popup with.

  const setPlacement = useContext(PlacementContext)
  createEffect(() => {
    setPlacement?.({
      side: local.side,
      sideOffset: local.sideOffset,
      align: local.align,
      alignOffset: local.alignOffset,
    })
  })
  return (
    <Portal>
      <MenuPositioner {...styleProps(menuPositioner)}>
        <MenuContent
          data-slot="context-menu-content"
          {...rest}
          {...styleProps(
            local.class,
            popupMotion,
            menuSurface,
            contextMenu.content,
            local.sx
          )}
        >
          {local.children}
        </MenuContent>
      </MenuPositioner>
    </Portal>
  )
}

function ContextMenuGroup(props: {
  asChild?: MenuItemGroupProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "asChild",
    "class",
    "sx",
    "children",
  ])
  return (
    <MenuItemGroup
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="context-menu-group"
      {...rest}
      {...styleProps(local.class, local.sx)}
    >
      {local.children}
    </MenuItemGroup>
  )
}

function ContextMenuItem(props: {
  value?: string | undefined
  inset?: boolean | undefined
  variant?: "default" | "destructive" | undefined
  asChild?: MenuItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps({ inset: false, variant: "default" } as const, props),
    ["value", "inset", "variant", "asChild", "class", "sx", "children"]
  )
  // Ark names every item with `value`, which its select events report; one without it gets its own.

  const id = createUniqueId()
  return (
    <MenuItem
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="context-menu-item"
      value={local.value ?? id}
      data-inset={local.inset || undefined}
      data-variant={local.variant}
      {...rest}
      {...styleProps(
        local.class,
        menuRowBase,
        menuRowPadding,
        local.variant === "destructive" && menuRowDestructive,
        local.sx
      )}
    >
      {local.children}
    </MenuItem>
  )
}

function ContextMenuLabel(props: {
  inset?: boolean | undefined
  asChild?: MenuItemGroupLabelProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps({ inset: false } as const, props),
    ["inset", "asChild", "class", "sx", "children"]
  )
  return (
    <MenuItemGroupLabel
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="context-menu-label"
      data-inset={local.inset || undefined}
      {...rest}
      {...styleProps(local.class, menuLabel, menuLabelWeight, local.sx)}
    >
      {local.children}
    </MenuItemGroupLabel>
  )
}

function ContextMenuPortal(props: {
  children?: JSX.Element | undefined
  sx?: Sx | undefined
  class?: string | undefined
}) {
  const [local] = splitProps(props, ["children", "sx", "class"])
  // Upstream's portal around the content. The content here teleports itself to `<body>`, so this only
  // passes its children through, for markup written for both.
  return <>{local.children}</>
}

function ContextMenuRadioGroup(props: {
  asChild?: MenuRadioItemGroupProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, [
    "asChild",
    "class",
    "sx",
    "children",
  ])
  return (
    <MenuRadioItemGroup
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="context-menu-radio-group"
      {...rest}
      {...styleProps(local.class, local.sx)}
    >
      {local.children}
    </MenuRadioItemGroup>
  )
}

function ContextMenuRadioItem(props: {
  value: string
  inset?: boolean | undefined
  asChild?: MenuRadioItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps({ inset: false } as const, props),
    ["value", "inset", "asChild", "class", "sx", "children"]
  )
  // Ark's required `value` is declared here and passed on, so a project's type checker sees it.
  return (
    <MenuRadioItem
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="context-menu-radio-item"
      closeOnSelect={false}
      value={local.value}
      data-inset={local.inset || undefined}
      {...rest}
      {...styleProps(
        local.class,
        menuRowBase,
        menuCheckableRowPadding,
        contextMenu.checkableRow,
        local.sx
      )}
    >
      <span sx={contextMenu.indicator}>
        <MenuItemIndicator>
          <IconPlaceholder
            lucide="CheckIcon"
            tabler="IconCheck"
            hugeicons="Tick02Icon"
            phosphor="CheckIcon"
            remixicon="RiCheckLine"
          />
        </MenuItemIndicator>
      </span>
      {local.children}
    </MenuRadioItem>
  )
}

function ContextMenuSeparator(props: {
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx"])
  return (
    <MenuSeparator
      asChild={(childProps) => (
        <div
          {...childProps()}
          data-slot="context-menu-separator"
          {...rest}
          {...styleProps(
            childProps().class,
            local.class,
            menuSeparator,
            local.sx
          )}
        />
      )}
    />
  )
}

function ContextMenuShortcut(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <span
      data-slot="context-menu-shortcut"
      {...rest}
      {...styleProps(local.class, menuShortcut, local.sx)}
    >
      {local.children}
    </span>
  )
}

function ContextMenuSub(props: {
  /** Ark's own placement, over what the content asks for. */
  positioning?: MenuRootProps["positioning"] | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
  sx?: Sx | undefined
  class?: string | undefined
}) {
  const [local, rest] = splitProps(props, [
    "positioning",
    "children",
    "sx",
    "class",
  ])
  // A submenu is a menu inside the menu: its trigger is an item of the outer one.

  // It renders no element: what a caller passes (`v-model:open` …) goes to Ark's root.

  // The content's `side`, `align` and offsets (Base UI's), placed from here as Ark places a popup.
  const [placement, setPlacement] = createSignal<PlacementProps>({})
  const locale = useLocaleContext()
  const resolved = createMemo(() => ({
    ...place(placement(), { rtl: locale?.()?.dir === "rtl" }),
    ...local.positioning,
  }))
  // The focus stays in the menu around it while the pointer opens it (`submenuInitialFocus`).
  const submenu: SubmenuContent = { element: null }
  const initialFocusEl = submenuInitialFocus(submenu)
  // A submenu's content is mounted with its menu's, not when it first opens, so it is there when
  // the submenu opens from the keyboard: Ark UI's menu then highlights the first item at once,
  // where for a content not yet mounted it waits for the next animation frame, which an engine can
  // run late.
  return (
    <PlacementContext.Provider value={setPlacement}>
      <SubmenuContext.Provider value={submenu}>
        <MenuRoot
          loopFocus
          positioning={resolved()}
          initialFocusEl={initialFocusEl}
          {...rest}
        >
          {local.children}
        </MenuRoot>
      </SubmenuContext.Provider>
    </PlacementContext.Provider>
  )
}

/** The row that opens a submenu's `content`, in the menu around it. */
function rowOf(content: HTMLElement) {
  return content.ownerDocument.querySelector<HTMLElement>(
    `[aria-controls="${CSS.escape(content.id)}"]`
  )
}

/** The menu around a submenu's `content`: the `role="menu"` holding the row that opens it. */
function menuAround(content: HTMLElement) {
  return rowOf(content)?.closest<HTMLElement>('[role="menu"]')
}

/** Whether a row of the menu `content` is highlighted; a submenu's rows are not inside it. */
function highlightedIn(content: HTMLElement) {
  return content.querySelector("[data-highlighted]") !== null
}

/**
 * The `initialFocusEl` of a submenu's root: it keeps the focus where it is while no row of the
 * content is highlighted. Ark UI's menu (Zag's menu machine) moves the focus into a submenu on the
 * frame after it opens, however it opened; Base UI's moves it there only from the keyboard. Opened
 * by the pointer resting on its row, a submenu has no row highlighted, and the focus stays in the
 * menu around it, that row highlighted, so the arrow keys still move along that menu. Opened from
 * the keyboard, its first row is highlighted by then, and Ark's own choice stands.
 */
function submenuInitialFocus(submenu: SubmenuContent) {
  return (): false | null =>
    submenu.element && !highlightedIn(submenu.element) ? false : null
}

/**
 * Makes a submenu's `content` take the focus as a row of it is highlighted, and give it back as it
 * closes, in the same task; returns the release. A submenu opened from the keyboard has its first
 * row highlighted, and one opened by the pointer the row the pointer moves onto; until then the
 * focus stays in the menu around it (`submenuInitialFocus`). Ark UI's menu (Zag's menu machine)
 * moves the focus on the next animation frame: into a submenu's content after it opens, and back
 * to the menu around it after it closes (ArrowLeft). Until then the keys go to the menu that no
 * longer shows them, and an engine that runs that frame late leaves the focus behind. So the
 * content takes the focus as Ark shows it with a row highlighted, unless a submenu of its own is
 * open; and when it closes with the focus inside, the menu around it takes the focus back at once
 * if it is still open, its row for this submenu still highlighted. `open` reads whether the
 * submenu is open.
 */
function followSubmenuFocus(
  content: HTMLElement,
  open: () => boolean
): () => void {
  const observer = new MutationObserver(() => {
    const inside = content.contains(content.ownerDocument.activeElement)
    if (open() && !inside) {
      if (
        !content.hidden &&
        highlightedIn(content) &&
        !content.querySelector('[aria-haspopup="menu"][aria-expanded="true"]')
      )
        content.focus({ preventScroll: true })
    } else if (!open() && inside) {
      const around = menuAround(content)
      if (around?.dataset.state === "open")
        around.focus({ preventScroll: true })
    }
  })
  // Its own `hidden` and `data-state`, and its rows' highlight.
  observer.observe(content, {
    attributes: true,
    attributeFilter: ["hidden", "data-state", "data-highlighted"],
    subtree: true,
  })
  return () => observer.disconnect()
}

/**
 * Closes the submenu whose `content` this is when the menu around it, holding the focus,
 * highlights another row, as Base UI's does; returns the release. A submenu the pointer opened
 * leaves the focus in the menu around it, and the arrow keys there move off its row: Ark UI's
 * menu (Zag's menu machine) leaves the submenu open beside a row no longer highlighted. Its row is
 * found as it opens, since the menu around it may not be on the page before. `open` reads whether
 * the submenu is open, and `close` closes it.
 */
function closeSubmenuOffItsRow(
  content: HTMLElement,
  open: () => boolean,
  close: () => void
): () => void {
  let row: HTMLElement | null = null
  const left = new MutationObserver(() => {
    if (!open() || !row || row.hasAttribute("data-highlighted")) return
    if (menuAround(content)?.contains(content.ownerDocument.activeElement))
      close()
  })
  const opened = new MutationObserver(() => {
    if (!open()) return
    const found = rowOf(content)
    if (found === row) return
    left.disconnect()
    row = found
    if (row)
      left.observe(row, {
        attributes: true,
        attributeFilter: ["data-highlighted"],
      })
  })
  opened.observe(content, {
    attributes: true,
    attributeFilter: ["hidden", "data-state"],
  })
  return () => {
    opened.disconnect()
    left.disconnect()
  }
}

/**
 * Makes Escape close the submenu whose `content` this is and no other menu, as Base UI's does;
 * returns the release. Ark UI's menu (Zag's menu machine) closes the whole menu when Escape is
 * pressed in a submenu, and has no option to close the submenu alone. Zag hears Escape on the
 * document, in the capture phase, so the window hears it first here and stops it there: the
 * innermost submenu open closes, whether the focus is in it or in a menu around it, and
 * `followSubmenuFocus` gives the focus to the menu around it, its row for this submenu still
 * highlighted. A key pressed outside these menus, in a dialog opened over them, is left to Zag.
 * `open` reads whether the submenu is open, and `close` closes it.
 */
function closeSubmenuOnEscape(
  content: HTMLElement,
  open: () => boolean,
  close: () => void
): () => void {
  const view = content.ownerDocument.defaultView
  if (!view) return () => {}
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.isComposing || !open()) return
    // A submenu open inside this one is the one to close.
    if (content.querySelector('[aria-haspopup="menu"][aria-expanded="true"]'))
      return
    const target = event.target instanceof Node ? event.target : null
    let menu: HTMLElement | null | undefined = content
    while (menu && !menu.contains(target)) menu = menuAround(menu)
    if (!menu) return
    event.preventDefault()
    event.stopImmediatePropagation()
    close()
  }
  view.addEventListener("keydown", onKeyDown, { capture: true })
  return () => view.removeEventListener("keydown", onKeyDown, { capture: true })
}

function ContextMenuSubContent(props: {
  // Declared here, not imported: Vue resolves an imported props type through TypeScript's
  // JavaScript API, which TypeScript 7 does not have.
  side?:
    | "top"
    | "right"
    | "bottom"
    | "left"
    | "inline-start"
    | "inline-end"
    | undefined
  sideOffset?: number | undefined
  align?: "start" | "center" | "end" | undefined
  alignOffset?: number | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps(
      {
        side: "inline-end",
        sideOffset: 0,
        align: "start",
        alignOffset: 4,
      } as const,
      props
    ),
    ["side", "sideOffset", "align", "alignOffset", "class", "sx", "children"]
  )
  // Base UI's placement, which the root places the popup with.

  const setPlacement = useContext(PlacementContext)
  createEffect(() => {
    setPlacement?.({
      side: local.side,
      sideOffset: local.sideOffset,
      align: local.align,
      alignOffset: local.alignOffset,
    })
  })
  // It takes the focus as a row of it is highlighted and gives it back as it closes, in that same
  // task (`followSubmenuFocus`), closes as the menu around it moves off its row
  // (`closeSubmenuOffItsRow`), and Escape closes it alone (`closeSubmenuOnEscape`).
  const menu = useMenuContext()
  const submenu = useContext(SubmenuContext)
  let releases: (() => void)[] = []
  const release = () => {
    for (const each of releases) each()
    releases = []
  }
  onCleanup(release)
  return (
    <Portal>
      <MenuPositioner {...styleProps(menuPositioner)}>
        <MenuContent
          data-slot="context-menu-sub-content"
          {...rest}
          ref={(element: HTMLDivElement) => {
            release()
            if (submenu) submenu.element = element
            const open = () => menu().open
            const close = () => menu().setOpen(false)
            releases = [
              followSubmenuFocus(element, open),
              closeSubmenuOffItsRow(element, open, close),
              closeSubmenuOnEscape(element, open, close),
            ]
            ;(rest.ref as ((element: HTMLDivElement) => void) | undefined)?.(
              element
            )
          }}
          {...styleProps(
            local.class,
            popupMotion,
            menuSurface,
            contextMenu.content,
            contextMenu.subContent,
            local.sx
          )}
        >
          {local.children}
        </MenuContent>
      </MenuPositioner>
    </Portal>
  )
}

function ContextMenuSubTrigger(props: {
  inset?: boolean | undefined
  asChild?: MenuTriggerItemProps["asChild"] | undefined
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(
    mergeProps({ inset: false } as const, props),
    ["inset", "asChild", "class", "sx", "children"]
  )
  return (
    <MenuTriggerItem
      {...(local.asChild === undefined ? {} : { asChild: local.asChild })}
      data-slot="context-menu-sub-trigger"
      data-inset={local.inset || undefined}
      {...rest}
      {...styleProps(
        local.class,
        menuRowBase,
        menuRowPadding,
        contextMenu.subTrigger,
        local.sx
      )}
    >
      {local.children}
      <IconPlaceholder
        lucide="ChevronRightIcon"
        tabler="IconChevronRight"
        hugeicons="ArrowRight01Icon"
        phosphor="CaretRightIcon"
        remixicon="RiArrowRightSLine"
        {...styleProps(contextMenu.subTriggerIcon)}
      />
    </MenuTriggerItem>
  )
}

function ContextMenuTrigger(props: {
  class?: string | undefined
  sx?: Sx | undefined
  children?: JSX.Element | undefined
  [attribute: string]: unknown
}) {
  const [local, rest] = splitProps(props, ["class", "sx", "children"])
  return (
    <MenuContextTrigger
      asChild={(childProps) => (
        <>
          <div
            {...childProps()}
            data-slot="context-menu-trigger"
            {...rest}
            {...styleProps(
              childProps().class,
              local.class,
              contextMenu.trigger,
              local.sx
            )}
          >
            {local.children}
          </div>
        </>
      )}
    />
  )
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  ContextMenuPortal,
}
