/**
 * A page's field: several colours run into each other, drawn in CSS (`design/kit/bloom.ts`),
 * so no picture is fetched. The scene's name picks the colourway, so a page keeps the same field
 * every time it is drawn.
 */
import type { SceneId } from "@/components/header/nav"
import type { Sx } from "@workspace/registry/lib/sx"
import { field, wayOf } from "@/design/kit/bloom"

export function ScenePixels({
  scene,
  sx,
}: {
  scene: SceneId
  /** Kept from the pictures' component, and unused: a field has no picture to load or dissolve. */
  dissolve?: "up" | "hero"
  fade?: number
  cell?: number
  priority?: boolean
  sx?: Sx
}) {
  return <span aria-hidden="true" sx={[field.base, wayOf(scene), sx]} />
}
