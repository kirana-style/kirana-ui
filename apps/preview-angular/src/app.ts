import { Component, signal } from "@angular/core"
import type { Type } from "@angular/core"
import { NgComponentOutlet } from "@angular/common"
import { css, props } from "@kirana-style/core"
import { space } from "@workspace/registry/core/scales"

import { Charts } from "./charts"
import { Showcase } from "./showcase"
import { KiranaToasters, NgToasters, UisdkToasters } from "./toasters"

const list = css({
  display: "flex",
  flexDirection: "column",
  gap: space[2],
  padding: space[6],
})

/**
 * One page per item, as `/preview/angular/<base>/<item>` (NG Primitives', Kirana Primitives' or
 * ui-sdk's), and the showcase (Kirana Primitives', the default base's); the root lists them. An
 * item that is not there, or fails to load, says so rather than showing the list.
 */
const route = location.pathname.match(
  /\/(ng|kirana|uisdk)\/([a-z0-9-]+?)(?:\.html)?\/?$/
)
const base = route?.[1] === "kirana" || route?.[1] === "uisdk" ? route[1] : "ng"
const item = route?.[2]
const isShowcase = item === "showcase" && base === "kirana"

/**
 * The base's map of items, loaded by the page that names the base: a map holds a loader per item,
 * hundreds of them, so a frame that carried both bases' would load two maps to show one item.
 */
const loadPreviews = (): Promise<{
  previews: Record<string, () => Promise<{ default: Type<unknown> }>>
}> =>
  base === "kirana"
    ? import("@workspace/registry/bases/angular-kirana/previews")
    : base === "uisdk"
      ? import("@workspace/registry/bases/angular-uisdk/previews")
      : import("@workspace/registry/bases/angular-ng/previews")

@Component({
  selector: "preview-root",
  imports: [
    Charts,
    KiranaToasters,
    NgComponentOutlet,
    NgToasters,
    Showcase,
    UisdkToasters,
  ],
  template: `
    <!-- The app's own pages, the home page's showcase and \`/create\`'s charts, each loaded on its
         own page alone: the showcase's cards bring the AI SDK and a dozen components no item page
         needs. -->
    @if (isShowcase) {
      @defer (on immediate) {
        <preview-showcase />
      }
    } @else if (item === "charts") {
      @defer (on immediate) {
        <preview-charts />
      }
    } @else if (failure()) {
      <p [class]="list">{{ failure() }}</p>
    } @else if (current()) {
      <ng-container *ngComponentOutlet="current()" />
      <!-- Sonner's toaster, as upstream's site mounts it on every page (\`top-center\`), and
           Toast's, as React's Base UI pages do; loaded after the page, since only the items that
           show a toast need them. -->
      @defer (on idle) {
        @if (base === "kirana") {
          <preview-kirana-toasters />
        } @else if (base === "uisdk") {
          <preview-uisdk-toasters />
        } @else {
          <preview-ng-toasters />
        }
      }
    } @else if (!item) {
      <nav [class]="list">
        @for (name of names(); track name) {
          <a [href]="'/preview/angular/' + base + '/' + name">{{ name }}</a>
        }
      </nav>
    }
  `,
})
export class App {
  protected readonly item = item
  protected readonly base = base
  protected readonly isShowcase = isShowcase
  // Loaded only on its own page, as the other previews'.
  protected readonly current = signal<Type<unknown> | null>(null)
  protected readonly failure = signal<string | null>(null)
  protected readonly names = signal<string[]>([])
  protected readonly list = props(list).className

  constructor() {
    if (isShowcase || item === "charts") return
    void loadPreviews().then(({ previews }) => this.show(previews))
  }

  private show(
    previews: Record<string, () => Promise<{ default: Type<unknown> }>>
  ) {
    if (!item) {
      this.names.set([
        ...Object.keys(previews),
        ...(base === "ng" ? ["charts"] : []),
        ...(base === "kirana" ? ["showcase"] : []),
      ])
      return
    }
    const load = previews[item]
    if (!load) {
      this.failure.set(`There is no Angular preview named “${item}”.`)
      return
    }
    // A development server that has just re-bundled its dependencies answers the module after a
    // reload: one reload, then the error.
    const key = `kui-preview-reload:${item}`
    const storage = (() => {
      try {
        return sessionStorage
      } catch {
        return null
      }
    })()
    load()
      .then((module) => {
        storage?.removeItem(key)
        this.current.set(module.default)
      })
      .catch((error: unknown) => {
        if (storage && !storage.getItem(key)) {
          storage.setItem(key, "1")
          location.reload()
          return
        }
        storage?.removeItem(key)
        console.error(error)
        this.failure.set(
          `The Angular preview “${item}” failed to load: ${String(error)}`
        )
      })
  }
}
