/**
 * An item's installed files, as the site's code views show them: its registry document fetched in
 * the browser (`ComponentDocsConfig.registryItem`, `/r/<item>.json`), its files for one framework and base
 * in the reader's style (`installedFiles`), and each file's markup, highlighted by the
 * build's highlighter once it has loaded on demand, escaped until then.
 */
import * as React from "react"

import { useComponentDocs } from "@kirana-docs/react/components"
import { installedFiles } from "@kirana-docs/react/registry-item"
import type { RegistryItem } from "@kirana-docs/react/registry-item"

type Highlight = (source: string, lang: string) => string

const escape = (source: string) =>
  source.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export function useInstalledFiles(name: string, combination: string) {
  const { registryItem, codeStyle } = useComponentDocs()
  const [item, setItem] = React.useState<RegistryItem | null>(null)
  const [failed, setFailed] = React.useState(false)
  const [highlight, setHighlight] = React.useState<Highlight>()

  React.useEffect(() => {
    if (!registryItem) return
    let live = true
    fetch(registryItem(name))
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status))
        return response.json() as Promise<RegistryItem>
      })
      .then((value) => live && setItem(value))
      .catch(() => live && setFailed(true))
    void import("@kirana-docs/core/highlight").then(
      ({ highlightSource }) =>
        live &&
        setHighlight(
          () => (source: string, lang: string) => highlightSource(source, lang)
        )
    )
    return () => {
      live = false
    }
  }, [name, registryItem])

  return {
    failed,
    files: item ? installedFiles(item, combination, codeStyle) : null,
    /** A file's markup: highlighted, or escaped while the highlighter loads. */
    html: (source: string, lang: string) =>
      highlight ? highlight(source, lang) : escape(source),
  }
}
