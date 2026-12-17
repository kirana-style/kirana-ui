/**
 * A component's page is written once for every framework, its shared samples in JSX. This gives each
 * framework's page its own: a `tsx` sample outside a block for one variant (`::only`, a usage tab)
 * becomes a Vue template, a Svelte one or an Angular one, and the prose and the tables name a prop,
 * an event and a type as that framework does.
 *
 * Nothing is guessed. An Angular part's element and selector, and an event's name on Vue and
 * Angular, are read from the registry's own parts (`Parts`); a sample that has no counterpart by
 * rule (a component written out, a hook, a child that is a function) fails the content task, which
 * says to write it for each framework in `::only` blocks.
 */
import { parseSync } from "vite"

export type Framework = "react" | "vue" | "svelte" | "solid" | "angular"
/** Those whose markup is not JSX. */
type Template = "vue" | "svelte" | "angular"

/** What the registry's parts say, for one framework and base. */
export type Parts = {
  /** An Angular part's element and attribute: `ItemMedia` is `<div kuiItemMedia>`. */
  angular: (part: string) => { element: string; attribute?: string } | undefined
  /** An event's name on this page's parts, from React's: `onValueChange`. */
  event: (prop: string) => string | undefined
  /** Whether a part gives what it holds this value: a slot's prop, a template's `let`. */
  gives: (value: string) => boolean
  /** Lucide's package there: `@lucide/vue`. */
  icons: string
}

/** The elements a part takes as props, and what holds each on Angular: in a template, or as it is. */
const SLOTS: Record<string, Record<string, string | undefined>> = {
  ChartContainer: { tooltip: "ng-template kuiChartTooltip", legend: undefined },
}

/** Attributes JSX names otherwise than HTML. */
const HTML_NAMES: Record<string, string> = {
  htmlFor: "for",
  className: "class",
  tabIndex: "tabindex",
  readOnly: "readonly",
  autoComplete: "autocomplete",
}
const VOID = new Set(["input", "img", "br", "hr"])

type Node = {
  type: string
  start: number
  end: number
  [key: string]: unknown
}

const kebab = (name: string) =>
  name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
const isPart = (name: string) => /^[A-Z]/.test(name)
/** An expression as an attribute's value in double quotes. */
const quoted = (code: string) => {
  if (!code.includes('"')) return code
  if (code.includes("'"))
    throw new Error(`a value with both kinds of quote: ${code}`)
  return code.replaceAll('"', "'")
}
const indent = (code: string, by = "  ") =>
  code.replace(/^(?=.)/gm, by).trimEnd()

/** A sample's script and its markup: the markup starts at the first line that opens an element. */
export function split(code: string): { script: string; markup: string } {
  const at = code.search(/^;?<[A-Za-z>]/m)
  if (at === -1) return { script: code.trim(), markup: "" }
  return {
    script: code.slice(0, at).trim(),
    markup: code.slice(at).replace(/^;/, "").trim(),
  }
}

/** React's alone: its types, its hooks and its packages. */
const REACTS =
  /\bReact\.|\bfrom "(?:react|react-dom|input-otp|@tanstack\/react-[\w-]+)"|\buse(?:State|Effect|Ref|Memo|Callback|Id|Context)\(/
/** JSX's, so Solid's too: a hook called, a component written out. */
const COMPONENTS = /\buse[A-Z]\w*\(|^(?:export )?function [A-Z]|<\/|\/>/m

function scriptOf(script: string, framework: Framework, parts: Parts) {
  const found =
    REACTS.exec(script) ??
    (framework === "solid" ? null : COMPONENTS.exec(script))
  if (found) throw new Error(`its script is React's (${found[0].trim()})`)
  return script.replaceAll('from "lucide-react"', `from "${parts.icons}"`)
}

function attribute(
  node: Node,
  code: string,
  framework: Template,
  onPart: boolean
): string {
  if (node.type !== "JSXAttribute") throw new Error("a spread of props")
  const name = (node.name as Node).name as string
  const value = node.value as Node | null
  const named = HTML_NAMES[name] ?? name
  const event = /^on[A-Z]/.test(name)
  if (value === null)
    return framework === "angular" && onPart ? `[${name}]="true"` : named
  if (value.type === "Literal") {
    const text = code.slice(value.start, value.end)
    return `${framework === "vue" && onPart ? kebab(named) : named}=${text}`
  }
  const inner = value.expression as Node
  if (inner.type.startsWith("JSX")) {
    throw new Error(`an element given as a prop (${name})`)
  }
  if (/Function/.test(inner.type))
    throw new Error(`a function given as a prop (${name})`)
  const expression = code.slice(inner.start, inner.end)
  if (framework === "svelte")
    return `${event && !onPart ? name.toLowerCase() : named}={${expression}}`
  if (event) throw new Error(`an event's handler (${name})`)
  return framework === "vue"
    ? `:${kebab(named)}="${quoted(expression)}"`
    : `[${named}]="${quoted(expression)}"`
}

/** The markup, each element, attribute and expression changed where it stands. */
function markupOf(source: string, framework: Template, parts: Parts): string {
  const code = `<>${source}</>`
  const { program, errors } = parseSync("sample.tsx", code) as unknown as {
    program: { body: Node[] }
    errors: { message: string }[]
  }
  if (errors.length > 0)
    throw new Error(`it does not parse (${errors[0]!.message})`)
  const edits: { start: number; end: number; text: string }[] = []
  const edit = (start: number, end: number, text: string) =>
    edits.push({ start, end, text })

  const visit = (node: Node) => {
    if (node.type === "JSXExpressionContainer") {
      const inner = node.expression as Node
      if (inner.type === "JSXEmptyExpression") {
        const comment = code
          .slice(node.start + 1, node.end - 1)
          .replace(/^\s*\/\*\s*|\s*\*\/\s*$/g, "")
        edit(node.start, node.end, `<!-- ${comment} -->`)
        return
      }
      if (inner.type === "Literal" && typeof inner.value === "string") {
        edit(node.start, node.end, inner.value)
        return
      }
      if (!/^(Identifier|MemberExpression|Literal)$/.test(inner.type))
        throw new Error("a child that is an expression")
      if (framework === "vue" || framework === "angular")
        edit(
          node.start,
          node.end,
          `{{ ${code.slice(inner.start, inner.end)} }}`
        )
      return
    }
    if (node.type !== "JSXElement" && node.type !== "JSXFragment") return
    if (node.type === "JSXElement") {
      const opening = node.openingElement as Node
      const closing = node.closingElement as Node | null
      const name = opening.name as Node
      const tag = code.slice(name.start, name.end)
      const part = isPart(tag)
      const held: string[] = []
      for (const each of opening.attributes as Node[]) {
        const prop = (each.name as Node | undefined)?.name as string
        const given = (each.value as Node | null)?.expression as
          | Node
          | undefined
        // An element given as a prop is the part's child: a slot, a snippet, a template.
        if (given?.type === "JSXElement" && prop in (SLOTS[tag] ?? {})) {
          const own = markupOf(
            code.slice(given.start, given.end),
            framework,
            parts
          )
          const holder = SLOTS[tag]![prop]
          held.push(
            framework === "vue"
              ? `<template #${prop}>\n${indent(own)}\n</template>`
              : framework === "svelte"
                ? `{#snippet ${prop}()}\n${indent(own)}\n{/snippet}`
                : holder
                  ? `<${holder}>\n${indent(own)}\n</${holder.split(" ")[0]}>`
                  : own
          )
          const before = /\s*$/.exec(code.slice(0, each.start))![0].length
          edit(each.start - before, each.end, "")
        } else
          edit(each.start, each.end, attribute(each, code, framework, part))
      }
      if (held.length > 0) {
        if (closing)
          throw new Error("an element given as a prop beside children")
        const element =
          framework === "angular" ? parts.angular(tag)!.element : tag
        const opened = code.slice(0, opening.end)
        edit(
          opened.search(/[^\S\n]*\/>$/),
          opening.end,
          `>\n${indent(held.join("\n"))}\n</${element}>`
        )
      }
      if (framework === "angular" && part) {
        const own = parts.angular(tag)
        // An icon of the reader's library: Lucide's is an attribute on the `<svg>` itself.
        const icon =
          tag === "Icon"
            ? "svg"
            : tag.endsWith("Icon")
              ? `svg lucide${tag.slice(0, -"Icon".length)}`
              : undefined
        if (!own && !icon)
          throw new Error(`no Angular part is named ${tag} on this base`)
        const element = own?.element ?? "svg"
        edit(
          name.start,
          name.end,
          // On a line of its own where the attributes are.
          own
            ? [element, own.attribute]
                .filter(Boolean)
                .join(/^\s*/.exec(code.slice(name.end))![0] || " ")
            : icon!
        )
        if (closing) edit(closing.start, closing.end, `</${element}>`)
        else if (!VOID.has(element) && held.length === 0) {
          const end = code.slice(0, opening.end).search(/\s*\/>$/)
          edit(end, opening.end, `></${element}>`)
        }
      }
    }
    for (const child of node.children as Node[]) visit(child)
  }
  const root = (program.body[0] as Node).expression as Node
  visit(root)

  let out = code
  for (const { start, end, text } of edits.sort((a, b) => b.start - a.start))
    out = out.slice(0, start) + text + out.slice(end)
  return out.slice("<>".length, -"</>".length)
}

/** One sample in a framework's own code: its fences, a language and what it holds. */
export function sampleFor(
  code: string,
  framework: Framework,
  parts: Parts
): { lang: string; code: string }[] {
  if (framework === "react") return [{ lang: "tsx", code }]
  if (framework === "solid")
    return [
      {
        lang: "tsx",
        code: scriptOf(code, framework, parts).replaceAll("htmlFor=", "for="),
      },
    ]
  const { script: written, markup } = split(code)
  const script = scriptOf(written, framework, parts)
  if (!markup) return [{ lang: "ts", code: script }]
  const own = markupOf(markup, framework, parts)
  if (framework === "angular")
    return [
      ...(script ? [{ lang: "ts", code: script }] : []),
      { lang: "html", code: own },
    ]
  if (framework === "vue")
    return [
      {
        lang: "vue",
        code: [
          ...(script
            ? [`<script setup lang="ts">\n${script}\n</script>\n`]
            : []),
          `<template>\n${indent(own)}\n</template>`,
        ].join("\n"),
      },
    ]
  return [
    {
      lang: "svelte",
      code: script
        ? `<script lang="ts">\n${indent(script)}\n</script>\n\n${own}`
        : own,
    },
  ]
}

/** A handler's type as Angular's output says it: what it emits. */
export function emitted(type: string): string {
  const found = /^\((.*)\) => void$/.exec(type.trim())
  if (!found) return type
  const inside = found[1]!.trim()
  if (!inside) return "void"
  // The parameters, split at the commas that are not inside brackets.
  const given: string[] = []
  let depth = 0
  let from = 0
  for (let index = 0; index <= inside.length; index++) {
    const letter = inside[index]
    if (letter && "<([{".includes(letter)) depth++
    else if (letter && ">)]}".includes(letter)) depth--
    else if (letter === undefined || (letter === "," && depth === 0)) {
      given.push(inside.slice(from, index).trim())
      from = index + 1
    }
  }
  if (given.length === 1) return given[0]!.replace(/^\w+\??:\s*/, "")
  return `{ ${given.join("; ")} }`
}

/**
 * React's `children`, by its type: what each framework calls it, and its type there. A child that
 * is a function of something (`(place: number) => ReactNode`) is given it: a slot's prop, a
 * snippet's parameter, a template's `let`.
 */
function childrenOf(
  type: string,
  framework: Exclude<Framework, "react">,
  parts: Parts
): { name: string; type: string } | undefined {
  // An element, or a function of what is shown: a slot is given its fields, a snippet the whole.
  const either = /^ReactNode \| \(\((\w+): (\w+)\) => ReactNode\)$/.exec(type)
  if (either) {
    const [, name, what] = either
    if (framework === "vue")
      return { name: "default slot", type: `\`${what}\`` }
    if (framework === "angular") return { name: "content", type: "-" }
    return {
      name: "`children`",
      type:
        framework === "svelte"
          ? `\`Snippet<[${name}: ${what}]>\``
          : `\`JSX.Element | ((${name}: Accessor<${what}>) => JSX.Element)\``,
    }
  }
  const given = /^\((\w+): (.+)\) => ReactNode$/.exec(type)
  if (!given && !/^(?:React\.)?ReactNode$/.test(type)) return undefined
  const [, name, what] = given ?? []
  if (framework === "vue")
    return {
      name: "default slot",
      type: name && parts.gives(name) ? `\`{ ${name}: ${what} }\`` : "-",
    }
  if (framework === "angular")
    return {
      name: "content",
      type: name && parts.gives(name) ? `\`let ${name}: ${what}\`` : "-",
    }
  if (framework === "svelte")
    return {
      name: "`children`",
      type: given ? `\`Snippet<[${name}: ${what}]>\`` : "`Snippet`",
    }
  return {
    name: "`children`",
    type: given ? `\`(${name}: ${what}) => JSX.Element\`` : "`JSX.Element`",
  }
}

/** What a prop that is drawn may be, where React's is a `ReactNode`. */
const DRAWN = {
  vue: "`string`",
  svelte: "`string | Snippet`",
  solid: "`JSX.Element`",
  angular: "`string`",
} as const

/** How a part is drawn as another element, where React's `render` is. Angular's is that element. */
const AS_CHILD = {
  vue: { name: "`as-child`", type: "`boolean`" },
  svelte: { name: "`asChild`", type: "`Snippet<[props]>`" },
  solid: { name: "`asChild`", type: "`(props) => JSX.Element`" },
} as const

/** A table's row, its cells, split at the bars that are not escaped. */
const cells = (row: string) => row.split(/(?<!\\)\|/).slice(1, -1)

/** A line of prose, or a row of a table, with the framework's own names. */
function proseLine(
  line: string,
  framework: Exclude<Framework, "react">,
  parts: Parts
): string | undefined {
  const event = (prop: string) => {
    const name = parts.event(prop)
    if (!name)
      throw new Error(
        `\`${prop}\`: no event of that name on this page's ${framework} parts`
      )
    return name
  }
  let out = line
  if (/^\|.*\|\s*$/.test(line)) {
    const row = cells(line)
    const prop = /^\s*`(\w+)`\s*$/.exec(row[0] ?? "")?.[1]
    if (prop && row.length > 1) {
      const type = /^\s*`(.*)`\s*$/.exec(row[1]!)?.[1]?.replaceAll("\\|", "|")
      const child =
        prop === "children" && type
          ? childrenOf(type, framework, parts)
          : undefined
      const as =
        prop === "render" &&
        framework !== "angular" &&
        /Element/.test(type ?? "")
          ? AS_CHILD[framework]
          : undefined
      // The element an Angular part is written on is the caller's.
      if (prop === "render" && framework === "angular") return undefined
      const own =
        child ??
        as ??
        (type === "ReactNode"
          ? { name: row[0]!.trim(), type: DRAWN[framework] }
          : undefined)
      if (own) {
        row[0] = ` ${own.name} `
        row[1] = ` ${own.type.replaceAll("|", "\\|")} `
      } else if (/^on[A-Z]/.test(prop) && type && framework === "angular")
        row[1] = ` \`${emitted(type).replaceAll("|", "\\|")}\` `
      out = `|${row.join("|")}|`
    }
  }
  out = out.replaceAll("`className`", "`class`")
  if (framework === "angular") {
    if (out.includes("`render`"))
      throw new Error("`render`: an Angular part is written on its element")
  } else {
    out = out.replaceAll("the `render` prop", AS_CHILD[framework].name)
    out = out.replaceAll("`render`", AS_CHILD[framework].name)
  }
  if (framework === "vue" || framework === "angular")
    out = out.replace(
      /`(on[A-Z]\w*)`/g,
      (_, prop: string) => `\`${event(prop)}\``
    )
  const left = /\b(?:React\.)?React(?:Node|Element)\b/.exec(out)
  if (left) throw new Error(`${left[0]} is React's type`)
  return out
}

/** A fence's title and marks on a translated sample: its file as the framework names it. */
const infoFor = (info: string, framework: Framework, lang: string) => {
  // The lines marked are React's.
  const own = info.replace(/\s*\{[\d,-]+\}/, "")
  // A template beside its class: the title is the class's file.
  if (lang === "html") return own.replace(/\s*title="[^"]*"/, "")
  return own.replace(
    /(title="[^"]*)\.tsx"/,
    `$1.${framework === "vue" || framework === "svelte" ? framework : "ts"}"`
  )
}

/** A page narrowed to one variant, its shared samples and names in that variant's framework. */
export function inFramework(
  page: string,
  framework: Framework,
  parts: Parts
): string {
  if (framework === "react") return page
  const problems: string[] = []
  const out: string[] = []
  const lines = page.split("\n")
  let heading = ""
  const attempt = (what: string, work: () => void) => {
    try {
      work()
    } catch (error) {
      problems.push(
        `  ${heading || "the page"}: ${what}${(error as Error).message}`
      )
    }
  }
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]!
    const fence = /^(`{3,})(\S*)(.*)$/.exec(line)
    if (fence) {
      const end = lines.indexOf(fence[1]!, index + 1)
      const code = lines.slice(index + 1, end).join("\n")
      // Vue's, Svelte's and Angular's own blocks are never `tsx`, so one that is was shared.
      if (fence[2] !== "tsx") out.push(...lines.slice(index, end + 1))
      else
        attempt("a sample has no counterpart: ", () =>
          out.push(
            sampleFor(code, framework, parts)
              .map(
                (sample) =>
                  `${fence[1]}${sample.lang}${sample.lang === "tsx" ? fence[3] : infoFor(fence[3]!, framework, sample.lang)}\n${sample.code}\n${fence[1]}`
              )
              .join("\n\n")
          )
        )
      index = end
      continue
    }
    if (/^#{1,4} /.test(line)) heading = line
    attempt("", () => {
      const own = proseLine(line, framework, parts)
      if (own !== undefined) out.push(own)
    })
  }
  if (problems.length > 0) throw new Error(problems.join("\n"))
  return out.join("\n")
}
