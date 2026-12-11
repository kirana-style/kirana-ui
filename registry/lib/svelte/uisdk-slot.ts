/**
 * ui-sdk's parts for Svelte, beside `UisdkPart.svelte`: where a popup renders, Base UI's sides as
 * ui-sdk's, and the scroll animations a closing popup ends. React's and Vue's `uisdk-slot` have the
 * same.
 */

/**
 * Where a ui-sdk popup renders: the document's body, as Base UI's portal (and the Ark UI parts'
 * `Portal`) puts it, so it inherits the page's text styles rather than its trigger's
 * surroundings'. Nothing on the server, where no popup is open.
 */
export function popupContainer(): HTMLElement | undefined {
  return typeof document === "undefined" ? undefined : document.body
}

/** Base UI's sides: the physical four and the logical two, which ui-sdk takes as written. */
export type BaseSide =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "inline-start"
  | "inline-end"
