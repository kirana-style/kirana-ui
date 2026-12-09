/**
 * Where a page showed its landscape, it shows a field: several colours run into each other, drawn
 * in CSS (`kit/bloom.ts` in docs-ui), so no picture is fetched. The scene's name picks the
 * colourway, so a page keeps the same field every time it is drawn.
 */
import type { SceneId } from "@/components/header/nav"
import type { Sx } from "@workspace/registry/lib/sx"
import { field, wayOf } from "@workspace/docs-ui/kit/bloom.ts"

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
