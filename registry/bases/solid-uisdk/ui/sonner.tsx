import { props as styleProps } from "@kirana-style/core"
import type { Sx } from "@kirana-style/core"
import { omit, onSettled } from "solid-js"
import type { ComponentProps } from "solid-js"
import { Toaster as Sonner } from "solid-sonner"

import { theme } from "../../../core/tokens"
import { IconPlaceholder } from "./icon-placeholder"
import { keepAboveModals } from "../../../lib/above-modals"
import { aboveModals } from "../../../styles/above-modals.styles"
import { sonner } from "../../../styles/sonner.styles"

/**
 * Pass `theme` from your colour mode (Sonner's `light`, `dark` or `system`, the default here);
 * upstream reads it from `next-themes`. ui-sdk's modals are in the browser's top layer, so the
 * toaster is too, over them.
 */
function Toaster(
  props: Omit<ComponentProps<typeof Sonner>, "class" | "className"> & {
    sx?: Sx | undefined
  }
) {
  const local = props
  let layer: HTMLDivElement | undefined
  onSettled(() => (layer ? keepAboveModals(layer) : undefined))
  const rest = omit(props, "theme", "sx")
  const toasterClass = () => {
    const name = styleProps(sonner.toaster, local.sx).class
    return name === undefined ? {} : { class: name }
  }
  return (
    <div ref={(element) => (layer = element)} popover="manual" sx={aboveModals}>
      <Sonner
        theme={local.theme ?? "system"}
        {...toasterClass()}
        style={{
          "--normal-bg": theme.popover,
          "--normal-text": theme.popoverForeground,
          "--normal-border": theme.border,
          "--border-radius": "var(--sonner-radius)",
        }}
        icons={{
          success: (
            <IconPlaceholder
              lucide="CircleCheckIcon"
              tabler="IconCircleCheck"
              hugeicons="CheckmarkCircle02Icon"
              phosphor="CheckCircleIcon"
              remixicon="RiCheckboxCircleLine"
              {...styleProps(sonner.icon)}
            />
          ),
          info: (
            <IconPlaceholder
              lucide="InfoIcon"
              tabler="IconInfoCircle"
              hugeicons="InformationCircleIcon"
              phosphor="InfoIcon"
              remixicon="RiInformationLine"
              {...styleProps(sonner.icon)}
            />
          ),
          warning: (
            <IconPlaceholder
              lucide="TriangleAlertIcon"
              tabler="IconAlertTriangle"
              hugeicons="Alert02Icon"
              phosphor="WarningIcon"
              remixicon="RiErrorWarningLine"
              {...styleProps(sonner.icon)}
            />
          ),
          error: (
            <IconPlaceholder
              lucide="OctagonXIcon"
              tabler="IconAlertOctagon"
              hugeicons="MultiplicationSignCircleIcon"
              phosphor="XCircleIcon"
              remixicon="RiCloseCircleLine"
              {...styleProps(sonner.icon)}
            />
          ),
          loading: (
            <IconPlaceholder
              lucide="Loader2Icon"
              tabler="IconLoader"
              hugeicons="Loading03Icon"
              phosphor="SpinnerIcon"
              remixicon="RiLoaderLine"
              {...styleProps(sonner.loading)}
            />
          ),
        }}
        {...rest}
      />
    </div>
  )
}

export { Toaster }
