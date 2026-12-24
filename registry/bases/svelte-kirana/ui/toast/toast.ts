import { createToaster } from "@kirana-ui/svelte/toast"
import type { ToastOptions as KiranaOptions } from "@kirana-ui/svelte/toast"

type ToastType = "success" | "error" | "info" | "warning" | "loading"

/** Base UI's toast options, as every Svelte base's `toast.add` takes them. */
export type ToastOptions = {
  id?: string | undefined
  title?: string | undefined
  description?: string | undefined
  type?: ToastType | undefined
  timeout?: number | undefined
  priority?: "low" | "high" | undefined
  actionProps?:
    | { children: string; onClick?: (() => void) | undefined }
    | undefined
  onClose?: (() => void) | undefined
}

type PromiseStep<T> =
  | string
  | ToastOptions
  | ((value: T) => string | ToastOptions)

/** The page's toasts, as Base UI's provider holds three at once. */
export const toaster = createToaster({ limit: 3 })

/**
 * Base UI's options as Kirana Primitives': its `actionProps` are their `action`, its `priority` their
 * politeness; `timeout` is the same on both (`0` for one that stays). Base UI's action leaves the
 * toast open: pressing it keeps the toast unless its handler closes it.
 */
function optionsOf(options: ToastOptions): KiranaOptions & {
  id?: string | undefined
} {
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

function stepOf<T>(step: PromiseStep<T>) {
  // A step given as text is its description, as Base UI's (Kirana Primitives' toaster takes text as a title).
  const one = (value: string | ToastOptions) =>
    optionsOf(typeof value === "string" ? { description: value } : value)
  return typeof step === "function" ? (value: T) => one(step(value)) : one(step)
}

/** Base UI's toast manager (`add`, `close`, `update`, `promise`) over Kirana Primitives' toaster. */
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
