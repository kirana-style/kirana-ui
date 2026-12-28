/**
 * An element of the page kept over ui-sdk's modals. ui-sdk draws its popups in the browser's top
 * layer, so whatever another package fixes to the viewport, Sonner's toasts among it, is under an
 * open dialog's backdrop whatever its `z-index`. An element shown in the top layer itself and named
 * a persistent layer stays over every modal, takes presses, and a press in it closes no dialog.
 * It carries `popover="manual"` and `aboveModals` (`above-modals.styles.ts`), which takes the
 * browser's popover box off it. Returns the way back.
 */
import { bindPersistentLayer } from "@ui-sdk/core"

export function keepAboveModals(element: HTMLElement): () => void {
  element.showPopover()
  const release = bindPersistentLayer(element)
  return () => {
    release()
    if (element.isConnected) element.hidePopover()
  }
}
