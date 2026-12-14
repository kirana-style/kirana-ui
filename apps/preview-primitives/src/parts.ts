/**
 * The parts a demo's markup writes, read from its text: the build names each part's element by
 * them (`partNames` in `vite.config.ts`), and the anatomy view names under the picture the ones it
 * does not show. Only the library's parts count: a dotted tag (`Dialog.Trigger`), or a name the
 * demo imports from `@kirana-ui/react`. A component of the demo's own (a tree's `Folder`) is not
 * one.
 */

/** The names a demo imports from the library: `import { Dialog } from "@kirana-ui/react/dialog"`. */
function imported(code: string): Set<string> {
  return new Set(
    [
      ...code.matchAll(
        /import\s*\{([^}]+)\}\s*from\s*"@kirana-ui\/react[^"]*"/g
      ),
    ].flatMap((found) =>
      (found[1] ?? "").split(",").map(
        (name) =>
          name
            .trim()
            .split(/\s+as\s+/)
            .pop() ?? ""
      )
    )
  )
}

/**
 * Where a tag's type arguments end (`<Tour.Popup<Step>`, `<List<Map<K, V>>`): the index after
 * their closing `>`, or -1 when they never close. An arrow's `=>` inside them closes nothing.
 */
function afterTypeArguments(code: string, from: number): number {
  let depth = 0
  for (let at = from; at < code.length; at++) {
    const char = code[at]
    if (char === "<") depth++
    else if (char === ">" && code[at - 1] !== "=") {
      depth--
      if (depth === 0) return at + 1
    }
  }
  return -1
}

/**
 * Each opening tag of a part, in the order written: its name, and where an attribute can go (after
 * the name and any type arguments). A JSX tag, not a type's `<`: nothing that names a value comes
 * just before it (`useState<Step>` is not a tag), and after it comes a space, a line's end, `/`,
 * `>`, or the tag's own type arguments.
 */
export function partTags(code: string): { part: string; end: number }[] {
  const library = imported(code)
  const found: { part: string; end: number }[] = []
  for (const match of code.matchAll(
    /(?<![\w)\]])<([A-Z][A-Za-z0-9]*(?:\.[A-Z][A-Za-z0-9]*)*)/g
  )) {
    const part = match[1]!
    let end = match.index + match[0].length
    if (code[end] === "<") end = afterTypeArguments(code, end)
    if (end < 0 || !/[\s/>]/.test(code[end] ?? "")) continue
    if (part.includes(".") || library.has(part)) found.push({ part, end })
  }
  return found
}

/** The markup with each part's name written on it: `<Dialog.Trigger data-part="Dialog.Trigger" …>`. */
export function nameParts(code: string): string {
  let named = ""
  let from = 0
  for (const { part, end } of partTags(code)) {
    named += `${code.slice(from, end)} data-part="${part}"`
    from = end
  }
  return named + code.slice(from)
}

/** Every part the markup writes, once each. */
export function partsOf(code: string): Set<string> {
  return new Set(partTags(code).map(({ part }) => part))
}
