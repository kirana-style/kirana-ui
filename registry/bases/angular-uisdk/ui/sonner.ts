import {
  Component,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  viewChild,
} from "@angular/core"
import type { ElementRef } from "@angular/core"
import { SxDirective } from "@kirana-style/angular"
import { props } from "@kirana-style/core"
import { NgxSonnerToaster, provideSonner } from "ngx-sonner"

import { theme } from "../../../core/tokens"
import { IconPlaceholder } from "../../../icons/angular"
import { keepAboveModals } from "../../../lib/above-modals"
import { aboveModals } from "../../../styles/above-modals.styles"
import { sonner } from "../../../styles/sonner.styles"

type Position =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right"

/**
 * Sonner's toaster: `<kui-toaster position="top-center" />` once in the app, and `toast()` from
 * `ngx-sonner` wherever a toast is shown. `ngx-sonner`, Sonner's Angular port, draws Sonner's
 * markup, takes the registry's colours and radius as variables, and each type's icon as a
 * template, here shadcn/ui's. Its toaster sits 32px from the edge, as Sonner 1's did; Sonner 2's,
 * React's, sits 24px away, which `provideSonner` sets for the toaster inside this one. ui-sdk's
 * modals are in the browser's top layer, so the toaster is too, over them: its list stays inside
 * this one's element, where `ngx-sonner` would move it to the end of the body.
 */
@Component({
  selector: "kui-toaster",
  imports: [IconPlaceholder, NgxSonnerToaster, SxDirective],
  providers: [provideSonner({ offset: "24px", appendToBody: false })],
  template: `
    <div #layer popover="manual" [sx]="aboveModals">
      <ngx-sonner-toaster
        [theme]="theme()"
        [position]="position()"
        [class]="toasterClass"
        [style]="style()"
      >
        <ng-template #successIcon>
          <svg
            iconPlaceholder
            lucide="CircleCheckIcon"
            tabler="IconCircleCheck"
            hugeicons="CheckmarkCircle02Icon"
            phosphor="CheckCircleIcon"
            remixicon="RiCheckboxCircleLine"
            [sx]="icon"
          ></svg>
        </ng-template>
        <ng-template #infoIcon>
          <svg
            iconPlaceholder
            lucide="InfoIcon"
            tabler="IconInfoCircle"
            hugeicons="InformationCircleIcon"
            phosphor="InfoIcon"
            remixicon="RiInformationLine"
            [sx]="icon"
          ></svg>
        </ng-template>
        <ng-template #warningIcon>
          <svg
            iconPlaceholder
            lucide="TriangleAlertIcon"
            tabler="IconAlertTriangle"
            hugeicons="Alert02Icon"
            phosphor="WarningIcon"
            remixicon="RiErrorWarningLine"
            [sx]="icon"
          ></svg>
        </ng-template>
        <ng-template #errorIcon>
          <svg
            iconPlaceholder
            lucide="OctagonXIcon"
            tabler="IconAlertOctagon"
            hugeicons="MultiplicationSignCircleIcon"
            phosphor="XCircleIcon"
            remixicon="RiCloseCircleLine"
            [sx]="icon"
          ></svg>
        </ng-template>
        <ng-template #loadingIcon>
          <svg
            iconPlaceholder
            lucide="Loader2Icon"
            tabler="IconLoader"
            hugeicons="Loading03Icon"
            phosphor="SpinnerIcon"
            remixicon="RiLoaderLine"
            [sx]="loading"
          ></svg>
        </ng-template>
      </ngx-sonner-toaster>
    </div>
  `,
})
class Toaster {
  readonly theme = input<"light" | "dark" | "system">("system")
  readonly position = input<Position>("bottom-right")
  protected readonly aboveModals = aboveModals
  protected readonly icon = sonner.icon
  protected readonly loading = sonner.loading
  protected readonly toasterClass = props(sonner.toaster).className ?? ""
  protected readonly style = computed(() => ({
    "--normal-bg": theme.popover,
    "--normal-text": theme.popoverForeground,
    "--normal-border": theme.border,
    "--border-radius": "var(--sonner-radius)",
    ...(props(sonner.toaster).style as Record<string, string> | undefined),
  }))
  private readonly layer = viewChild.required<ElementRef<HTMLElement>>("layer")

  constructor() {
    const destroyRef = inject(DestroyRef)
    afterNextRender(() => {
      destroyRef.onDestroy(keepAboveModals(this.layer().nativeElement))
    })
  }
}

export { Toaster }
