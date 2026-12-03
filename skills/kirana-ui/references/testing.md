# Testing a page built with Kirana UI

## In jsdom (Vitest's or Jest's default DOM)

Click-level tests of Select, Dialog, AlertDialog, Combobox and the others work. jsdom has no Web
Animations API: on the Kirana Primitives base the components run without it (a popup opens and closes at
once), and its testing kit's `settled()` resolves without it too, so that base needs no polyfill.
On the other bases, whose popups wait for their exit animation through `element.getAnimations()`,
give jsdom one in the test setup:

```ts
// test/setup.ts
if (!Element.prototype.getAnimations) Element.prototype.getAnimations = () => []
if (!document.getAnimations) document.getAnimations = () => []
```

jsdom has no layout either: positions, sizes and scroll are 0. Test what a user does and sees
(roles, names, text, `aria-*`, `data-*` states), not where things are.

## In a real browser

Vitest's browser mode (Playwright) runs the real layout and animations. Prefer it for a popup's
placement, scrolling, focus and motion.

## Vitest reloads mid-run, then "Invalid hook call"

Vite finds a package's entry the first time a test imports it, bundles it and reloads the page.
When that happens after the run has started, the framework is loaded twice and React reports an
invalid hook call. Name every entry the tests import before the run, in the Vitest config:

```ts
// vitest.config.ts
export default defineConfig({
  optimizeDeps: {
    include: [
      "@kirana-ui/react",
      "@kirana-ui/react/testing",
      "@kirana-ui/react/agent",
    ],
  },
})
```

Add an entry there when a test first imports it (`@kirana-ui/<framework>/<entry>`, or another
package's).

## The Kirana Primitives base's testing kit

On the Kirana Primitives base, `@kirana-ui/<framework>/testing` has what the primitives' own checks are made
of (its section of `llms.txt` has every export):

- `faults(root)`: what is wrong under `root`, as sentences: an attribute no vocabulary names, a
  state written as a value it does not take (`data-open="false"`), a reference to an id that is not
  in the page, one id twice. `expect(faults(container)).toEqual([])`. `data-testid` and the agent
  bridge's `data-agent-*` marks are accepted; name any other attribute of the page's own in
  `faults(container, known(), { allow: ["data-qa"] })`.
- `settled()`: resolves once nothing is moving (no frame of an entrance or exit, no animation).
  Await it after a press instead of a timeout. It rejects after 5 seconds, saying what still
  moves, and at once when it cannot look at the page.
- `recorder()`: hand it as a change callback (`onValueChange: heard.listen`) and assert what it
  heard: `heard.said()` is `["value reason", …]`; `heard.refuse()` makes every change refused.

## What to assert

- Every trigger can be pressed and opens what it controls; Escape closes it; focus returns.
- A form submits once, with the controls' values, and a trigger inside it does not submit it.
- No console error and no unhandled rejection while the page is used.
- In both colour modes, and right to left if the project is.
