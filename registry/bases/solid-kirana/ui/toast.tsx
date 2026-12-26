/**
 * The toast manager: Kirana Primitives' toaster behind Base UI's API, so a page calls `toast.add`,
 * `toast.close`, `toast.update` and `toast.promise` as React's does. Three at most, as Base UI's
 * provider holds them; the viewport writes Base UI's stack variables on each toast.
 */
import { Toast as ToastPrimitive, createToaster } from "@kirana-ui/solid/toast"
import type { ToastOptions as KiranaOptions } from "@kirana-ui/solid/toast"
import { Match, Show, Switch, omit } from "solid-js"
import { props as styleProps } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"

import { toast as styles } from "../../../styles/toast.styles"
import { Button } from "./button"
import { IconPlaceholder } from "./icon-placeholder"
import { useLabels } from "../../../lib/solid2/labels-provider"

type ToastType = "success" | "error" | "info" | "warning" | "loading"

/** What `toast.add` takes: Base UI's options. */
export type ToastOptions = {
  id?: string | undefined
  title?: string | undefined
  description?: string | undefined
  type?: ToastType | undefined
  /** Milliseconds before it closes; 0 keeps it open. */
  timeout?: number | undefined
  priority?: "low" | "high" | undefined
  /** Its action button: the label, and what a press does. */
  actionProps?:
    | { children: string; onClick?: (() => void) | undefined }
    | undefined
  onClose?: (() => void) | undefined
}

/** A promise's toast at each step: options, a title, or one read from the result. */
type PromiseStep<T> =
  | string
  | ToastOptions
  | ((value: T) => string | ToastOptions)

/** The page's toasts, as Base UI's provider holds three at once. */
export const toaster = createToaster({ limit: 3 })

/**
 * Base UI's options as Kirana Primitives': its `timeout` is theirs (`0` for one that stays), its
 * `actionProps` their `action`, its `priority` their politeness. Base UI's action leaves the toast
 * open: pressing it keeps the toast unless its handler closes it.
 */
function optionsOf(
  options: ToastOptions
): KiranaOptions & { id?: string | undefined } {
  const { priority, actionProps, onClose, ...rest } = options
  return {
    ...rest,
    priority:
      priority === undefined
        ? undefined
        : priority === "high"
          ? "assertive"
          : "polite",
    action: actionProps && {
      label: actionProps.children,
      onAction: (details) => {
        details.cancel()
        actionProps.onClick?.()
      },
    },
    onClose: onClose && (() => onClose()),
  }
}

/** A promise's step as Kirana Primitives': a string is its title, as Base UI's manager takes it. */
function stepOf<T>(step: PromiseStep<T>) {
  // A step given as text is its description, as Base UI's (Kirana Primitives' toaster takes text as a title).
  const one = (value: string | ToastOptions) =>
    optionsOf(typeof value === "string" ? { description: value } : value)
  return typeof step === "function" ? (value: T) => one(step(value)) : one(step)
}

export const toast = {
  add: (options: ToastOptions) => toaster.add(optionsOf(options)),
  close: (id?: string) => toaster.dismiss(id),
  update: (id: string, options: ToastOptions) =>
    toaster.update(id, optionsOf(options)),
  promise<T>(
    promise: Promise<T>,
    options: {
      loading: PromiseStep<T>
      success: PromiseStep<T>
      error: PromiseStep<unknown>
    }
  ) {
    // The toaster hands the promise back, as Base UI's manager does.
    return toaster.promise(promise, {
      loading: stepOf(options.loading),
      success: stepOf(options.success),
      error: stepOf(options.error),
    } as Parameters<typeof toaster.promise>[1])
  },
}

/** The types that draw an icon, as React's `ToastIcon`. */
const TYPES = ["success", "info", "warning", "error", "loading"]

/** Kirana Primitives' viewport, always in the page; each toast its root, Base UI's content inside it. */
function Toaster(props: {
  /** Each toast's close button's name, which a screen reader announces: "Close toast". */
  closeLabel?: string | undefined
  /** The toasts' region's name, which a screen reader announces: "Notifications". */
  label?: string | undefined
  class?: string | undefined
  sx?: Sx | undefined
  [attribute: string]: unknown
}) {
  const rest = omit(props, "closeLabel", "label", "class", "sx")
  const labels = useLabels("toast")
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      toaster={toaster}
      label={props.label ?? labels().label}
      {...rest}
      {...styleProps(props.class, styles.viewport, props.sx)}
    >
      <ToastPrimitive.List>
        {(item) => {
          const type = () => item().type
          return (
            <ToastPrimitive.Root
              toast={item()}
              data-slot="toast"
              {...styleProps(styles.root)}
            >
              <ToastPrimitive.Content
                data-slot="toast-content"
                {...styleProps(styles.content)}
              >
                <Show when={type() && TYPES.includes(type()!)}>
                  <span data-slot="toast-icon" sx={styles.icon}>
                    <Switch>
                      <Match when={type() === "success"}>
                        <IconPlaceholder
                          lucide="CircleCheckIcon"
                          tabler="IconCircleCheck"
                          hugeicons="CheckmarkCircle02Icon"
                          phosphor="CheckCircleIcon"
                          remixicon="RiCheckboxCircleLine"
                          aria-hidden="true"
                          {...styleProps(styles.iconSuccess)}
                        />
                      </Match>
                      <Match when={type() === "info"}>
                        <IconPlaceholder
                          lucide="InfoIcon"
                          tabler="IconInfoCircle"
                          hugeicons="InformationCircleIcon"
                          phosphor="InfoIcon"
                          remixicon="RiInformationLine"
                          aria-hidden="true"
                          {...styleProps(styles.iconInfo)}
                        />
                      </Match>
                      <Match when={type() === "warning"}>
                        <IconPlaceholder
                          lucide="TriangleAlertIcon"
                          tabler="IconAlertTriangle"
                          hugeicons="Alert02Icon"
                          phosphor="WarningIcon"
                          remixicon="RiErrorWarningLine"
                          aria-hidden="true"
                          {...styleProps(styles.iconWarning)}
                        />
                      </Match>
                      <Match when={type() === "error"}>
                        <IconPlaceholder
                          lucide="OctagonXIcon"
                          tabler="IconAlertOctagon"
                          hugeicons="MultiplicationSignCircleIcon"
                          phosphor="XCircleIcon"
                          remixicon="RiCloseCircleLine"
                          aria-hidden="true"
                          {...styleProps(styles.iconError)}
                        />
                      </Match>
                      <Match when={type() === "loading"}>
                        <IconPlaceholder
                          lucide="Loader2Icon"
                          tabler="IconLoader"
                          hugeicons="Loading03Icon"
                          phosphor="SpinnerIcon"
                          remixicon="RiLoaderLine"
                          aria-hidden="true"
                          {...styleProps(styles.iconLoading)}
                        />
                      </Match>
                    </Switch>
                  </span>
                </Show>
                <div sx={styles.body}>
                  <Show when={item().title !== undefined}>
                    <ToastPrimitive.Title
                      data-slot="toast-title"
                      {...styleProps(styles.title)}
                    />
                  </Show>
                  <Show when={item().description !== undefined}>
                    <ToastPrimitive.Description
                      data-slot="toast-description"
                      {...styleProps(styles.description)}
                    />
                  </Show>
                </div>
                <Show when={item().action}>
                  <ToastPrimitive.Action
                    data-slot="toast-action"
                    render={(childProps) => (
                      <Button
                        {...childProps()}
                        variant="outline"
                        size="sm"
                        sx={styles.action}
                      />
                    )}
                  />
                </Show>
                <ToastPrimitive.Close
                  data-slot="toast-close"
                  aria-label={props.closeLabel ?? labels().close}
                  render={(childProps) => (
                    <Button
                      {...childProps()}
                      variant="ghost"
                      size="icon-sm"
                      sx={styles.close}
                    >
                      <IconPlaceholder
                        lucide="XIcon"
                        tabler="IconX"
                        hugeicons="Cancel01Icon"
                        phosphor="XIcon"
                        remixicon="RiCloseLine"
                        aria-hidden="true"
                      />
                    </Button>
                  )}
                />
              </ToastPrimitive.Content>
            </ToastPrimitive.Root>
          )
        }}
      </ToastPrimitive.List>
    </ToastPrimitive.Viewport>
  )
}

export { Toaster }
