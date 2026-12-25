/**
 * `vue-demi` as Vue 3 alone, which every import of it in this app resolves to
 * (`vite.config.ts`): Vue's own exports and the four names it adds. The package's own module
 * re-exports Vue's namespace object as `Vue`, which keeps every one of Vue's exports in the frame
 * each preview loads, used or not.
 */
export * from "vue"

export const isVue2 = false
export const isVue3 = true
export const Vue2 = undefined
export function install() {}
