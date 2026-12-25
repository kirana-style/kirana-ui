/**
 * Toast on ui-sdk's toaster (`createToaster`), behind Base UI's API: a page calls `toast.add`,
 * `toast.close`, `toast.update` and `toast.promise`, as React's and Vue's do; `<kui-toast-toaster />`,
 * once in the app, draws them in ui-sdk's region, rendered into the body, which is always in the
 * page, holds its toasts in a list, measures the stack, swipes them away, holds them while hovered
 * or focused and takes the focus on F6. Three at most, as Base UI's provider holds them; ui-sdk
 * keeps the next waiting, its timer stopped, until there is room.
 */
import { Component, Directive, input } from "@angular/core"
import {
  Toast as UiToast,
  ToastAction as UiToastAction,
  ToastClose as UiToastClose,
  ToastDescription as UiToastDescription,
  ToastRegion as UiToastRegion,
  ToastTitle as UiToastTitle,
  createToaster,
} from "@ui-sdk/angular/toast"
import type {
  ToastOptions as UiToastOptions,
  ToastType as UiToastType,
} from "@ui-sdk/angular/toast"
import { SxDirective, partSx } from "@kirana-style/angular"

import { IconPlaceholder } from "../../../icons/angular"
import { injectLabels } from "../../../lib/angular/labels-provider"
import {
  holdAttributes,
  KeepSlot,
  popupContainer,
} from "../../../lib/angular/uisdk-slot"
import { toast as styles } from "../../../styles/toast.styles"
import { Button } from "./button"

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
  onRemove?: (() => void) | undefined
}

/** A promise's toast at each step: options, a description, or one read from the result. */
type PromiseStep<T> =
  | string
  | ToastOptions
  | ((value: T) => string | ToastOptions)

/** The page's toasts, which `<kui-toast-toaster />` shows. */
export const toaster = createToaster<string>()

/**
 * Base UI's `onRemove`, heard once a toast has left the toaster: ui-sdk's toaster has no such
 * callback, so the toasts it holds are watched for one that is gone.
 */
const removals = new Map<string, () => void>()
let present = new Set<string>()
toaster.subscribe(() => {
  const now = new Set(toaster.toasts().map((item) => item.id))
  for (const [id, onRemove] of removals)
    if (present.has(id) && !now.has(id)) {
      removals.delete(id)
      onRemove()
    }
  present = now
})

/**
 * Base UI's options as ui-sdk's: its `timeout` is ui-sdk's `duration` (`Infinity` for one that
 * stays), its `actionProps` ui-sdk's `action`, its `priority` ui-sdk's politeness, its `onClose`
 * ui-sdk's `onDismiss`. Base UI's action leaves the toast open: pressing it keeps the toast unless
 * its handler closes it.
 */
function optionsOf(options: ToastOptions): UiToastOptions<string> {
  const {
    id,
    title,
    description,
    type,
    timeout,
    priority,
    actionProps,
    onClose,
    onRemove: _onRemove,
    ...rest
  } = options
  return {
    ...rest,
    ...(id === undefined ? {} : { id }),
    ...(title === undefined ? {} : { title }),
    ...(description === undefined ? {} : { description }),
    ...(type === undefined ? {} : { type }),
    ...(timeout === undefined
      ? {}
      : { duration: timeout === 0 ? Infinity : timeout }),
    ...(priority === undefined
      ? {}
      : { priority: priority === "high" ? "assertive" : "polite" }),
    ...(actionProps
      ? {
          action: {
            label: actionProps.children,
            dismiss: false,
            onAction: () => actionProps.onClick?.(),
          },
        }
      : {}),
    ...(onClose ? { onDismiss: () => onClose() } : {}),
  }
}

/** Keeps a toast's `onRemove` until it has left. */
function track(id: string, options: ToastOptions) {
  if (options.onRemove) removals.set(id, options.onRemove)
  return id
}

/**
 * A promise's step as ui-sdk's: a string is its description, as Base UI's manager takes it, and
 * the step's type is the state's (`loading`, `success`, `error`), as Base UI's.
 */
function stepOf<T>(step: PromiseStep<T>, type: UiToastType) {
  const one = (value: string | ToastOptions): UiToastOptions<string> => ({
    ...optionsOf(typeof value === "string" ? { description: value } : value),
    type,
  })
  return typeof step === "function" ? (value: T) => one(step(value)) : one(step)
}

/** The toasts, as React's `toast` manager: `toast.add({ title, description })`. */
export const toast = {
  add: (options: ToastOptions) => track(toaster(optionsOf(options)), options),
  close: (id?: string) => toaster.dismiss(id),
  update: (id: string, options: ToastOptions) => {
    track(id, options)
    toaster.update(id, optionsOf(options))
  },
  promise: <T>(
    promise: Promise<T>,
    options: {
      loading: PromiseStep<T>
      success: PromiseStep<T>
      error: PromiseStep<unknown>
    }
  ) => {
    // Shown at once: a step read from a result is read from none.
    const loading = stepOf(options.loading, "loading")
    toaster.promise(promise, {
      loading:
        typeof loading === "function" ? loading(undefined as T) : loading,
      success: stepOf(options.success, "success"),
      error: stepOf(options.error, "error"),
    })
    // The promise handed back, as Base UI's manager does.
    return promise
  },
}

/**
 * ui-sdk measures the stack under its own names (`--toast-offset`, its front height, its swipe),
 * which the styles read by Base UI's: each toast hands them on.
 */
const STACK = {
  "--toast-offset-y": "var(--toast-offset, 0px)",
  "--toast-frontmost-height": "var(--toast-front-height)",
  "--toast-swipe-movement-x": "var(--toast-swipe-x, 0px)",
  "--toast-swipe-movement-y": "var(--toast-swipe-y, 0px)",
}

/**
 * The region in the body as Base UI's viewport, under the page's popups, rather than in the top
 * layer: ui-sdk makes it a popover (`popover="manual"`) and resets the browser's popover styles
 * for it by its own slot (`toast-region`), which the registry's (`toast-viewport`) replaces, so the
 * browser's `inset: 0` would pin it to the top. The element drops that attribute when ui-sdk
 * writes it; ui-sdk's calls to show it as a popover then do nothing.
 */
@Directive({ selector: "[kuiToastViewportInBody]" })
class ToastViewportInBody {
  constructor() {
    holdAttributes((name) => name === "popover")
  }
}

/**
 * The toasts: `<kui-toast-toaster />`, once in the app. ui-sdk's region, at the bottom's end as
 * the viewport's styles place it (its `side` and `align` bound, as an `align` attribute would set
 * the region's text alignment), each toast its own, its content Base UI's (`data-behind` behind
 * the front toast, `data-expanded` while the stack is), its icon by type, title, description,
 * action and close.
 */
@Component({
  selector: "kui-toast-toaster",
  imports: [
    Button,
    IconPlaceholder,
    KeepSlot,
    SxDirective,
    ToastViewportInBody,
    UiToast,
    UiToastAction,
    UiToastClose,
    UiToastDescription,
    UiToastRegion,
    UiToastTitle,
  ],
  host: { style: "display: contents" },
  template: `
    <section
      uiToastRegion
      #region="uiToastRegion"
      kuiSlot="toast-viewport"
      kuiToastViewportInBody
      [toaster]="toaster"
      [side]="'bottom'"
      [align]="'end'"
      [maxVisible]="3"
      [container]="container"
      [class]="viewport.class"
      [style]="viewport.style"
    >
      @for (item of region.state().toasts; track item.toast.id) {
        <li
          [uiToast]="item.toast"
          #part="uiToast"
          kuiSlot="toast"
          [class]="root.class"
          [style]="stack"
        >
          <div
            data-slot="toast-content"
            [attr.data-behind]="part.state()?.front === false ? '' : null"
            [attr.data-expanded]="part.state()?.expanded ? '' : null"
            [sx]="styles.content"
          >
            @if (icons.includes(item.toast.type)) {
              <span data-slot="toast-icon" [sx]="styles.icon">
                @switch (item.toast.type) {
                  @case ("success") {
                    <svg
                      iconPlaceholder
                      lucide="CircleCheckIcon"
                      tabler="IconCircleCheck"
                      hugeicons="CheckmarkCircle02Icon"
                      phosphor="CheckCircleIcon"
                      remixicon="RiCheckboxCircleLine"
                      [sx]="styles.iconSuccess"
                      aria-hidden="true"
                    ></svg>
                  }
                  @case ("info") {
                    <svg
                      iconPlaceholder
                      lucide="InfoIcon"
                      tabler="IconInfoCircle"
                      hugeicons="InformationCircleIcon"
                      phosphor="InfoIcon"
                      remixicon="RiInformationLine"
                      [sx]="styles.iconInfo"
                      aria-hidden="true"
                    ></svg>
                  }
                  @case ("warning") {
                    <svg
                      iconPlaceholder
                      lucide="TriangleAlertIcon"
                      tabler="IconAlertTriangle"
                      hugeicons="Alert02Icon"
                      phosphor="WarningIcon"
                      remixicon="RiErrorWarningLine"
                      [sx]="styles.iconWarning"
                      aria-hidden="true"
                    ></svg>
                  }
                  @case ("error") {
                    <svg
                      iconPlaceholder
                      lucide="OctagonXIcon"
                      tabler="IconAlertOctagon"
                      hugeicons="MultiplicationSignCircleIcon"
                      phosphor="XCircleIcon"
                      remixicon="RiCloseCircleLine"
                      [sx]="styles.iconError"
                      aria-hidden="true"
                    ></svg>
                  }
                  @case ("loading") {
                    <svg
                      iconPlaceholder
                      lucide="Loader2Icon"
                      tabler="IconLoader"
                      hugeicons="Loading03Icon"
                      phosphor="SpinnerIcon"
                      remixicon="RiLoaderLine"
                      [sx]="styles.iconLoading"
                      aria-hidden="true"
                    ></svg>
                  }
                }
              </span>
            }
            <div [sx]="styles.body">
              @if (item.toast.title !== undefined) {
                <h2 uiToastTitle kuiSlot="toast-title" [sx]="styles.title"></h2>
              }
              @if (item.toast.description !== undefined) {
                <p
                  uiToastDescription
                  kuiSlot="toast-description"
                  [sx]="styles.description"
                ></p>
              }
            </div>
            @if (item.toast.action; as action) {
              <button
                kuiButton
                uiToastAction
                kuiSlot="toast-action"
                variant="outline"
                size="sm"
                [sx]="styles.action"
              >
                {{ action.label }}
              </button>
            }
            <button
              kuiButton
              uiToastClose
              kuiSlot="toast-close"
              variant="ghost"
              size="icon-sm"
              [attr.aria-label]="closeLabel() ?? labels().close"
              [sx]="styles.close"
            >
              <svg
                iconPlaceholder
                lucide="XIcon"
                tabler="IconX"
                hugeicons="Cancel01Icon"
                phosphor="XIcon"
                remixicon="RiCloseLine"
                aria-hidden="true"
              ></svg>
            </button>
          </div>
        </li>
      }
    </section>
  `,
})
class Toaster {
  /** Each toast's close button's name, which a screen reader announces: "Close toast". */
  readonly closeLabel = input<string | undefined>()
  protected readonly labels = injectLabels("toast")
  protected readonly toaster = toaster
  protected readonly styles = styles
  protected readonly container = popupContainer()
  protected readonly viewport = partSx(styles.viewport, undefined)
  protected readonly root = partSx(styles.root, undefined)
  protected readonly stack = {
    ...STACK,
    ...(this.root.style as Record<string, string> | undefined),
  }
  /** The types that draw an icon, as React's `ToastIcon`. */
  protected readonly icons: readonly string[] = [
    "success",
    "info",
    "warning",
    "error",
    "loading",
  ]
}

export { Toaster }
