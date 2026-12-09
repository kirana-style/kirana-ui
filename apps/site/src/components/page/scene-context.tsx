/**
 * The scene the page stands in, as the Kirana site's `scene-context.tsx`: `Page` names it once,
 * and the colourway of its fields and the page's hue follow from it.
 */
import { createContext, useContext } from "react"

import type { SceneId } from "@/components/header/nav"

const SceneContext = createContext<SceneId>("heritage-street")

export const SceneProvider = SceneContext.Provider

export function useScene(): SceneId {
  return useContext(SceneContext)
}
