/**
 * The oldest Kirana release that compiles every file the registry installs. A project on an earlier
 * one is stopped by `kirana-style ui` before it writes an item, so this moves only when a file starts
 * to need something a later release added, never because this repository takes a new release.
 *
 * `vp run registry:oldest` (CI's "every item as installed" on the oldest release) compiles every
 * item on it, and fails when a file needs a later one: write the file so that this release compiles
 * it, or raise this, which stops every project behind the new release.
 */
export const OLDEST_KIRANA = "0.4.11"

/** The Kirana releases the registry's items compile on, as each item's `kirana` says them. */
export const KIRANA_RANGE = `>=${OLDEST_KIRANA}`
