// The package's own configuration, for tools run inside it (the lint plugin, `kirana-style check`).
// Applications spread the same `registryConfig` into theirs.
import type { KiranaConfig } from "@kirana-style/core/config"
import { registryConfig } from "./core/kirana.ts"

export default {
  ...registryConfig,
  // An entry nothing can reach is a style no element gets: a warning here, so `vp run styles`
  // (`--max-warnings 0`) fails on one, where a project's own check keeps it an info.
  diagnostics: { "unreachable-entry": "warning" },
} satisfies KiranaConfig
