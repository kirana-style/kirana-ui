import { describe, expect, it } from "vite-plus/test"

import { LABELS, withLabels } from "./labels"

describe("withLabels", () => {
  it("changes only the strings it is given", () => {
    const labels = withLabels(LABELS, {
      dialog: { close: "Fermer" },
      pagination: { previous: "Précédent" },
    })
    expect(labels.dialog.close).toBe("Fermer")
    expect(labels.pagination.previous).toBe("Précédent")
    expect(labels.pagination.next).toBe("Next")
    expect(labels.sheet).toBe(LABELS.sheet)
    expect(LABELS.dialog.close).toBe("Close")
  })

  it("keeps a string left undefined", () => {
    const overrides = { dialog: { close: undefined } } as unknown as Parameters<
      typeof withLabels
    >[1]
    expect(withLabels(LABELS, overrides).dialog.close).toBe("Close")
  })

  it("lays an inner provider's strings over an outer one's", () => {
    const outer = withLabels(LABELS, { dialog: { close: "Fermer" } })
    const inner = withLabels(outer, { sheet: { close: "Zamknij" } })
    expect(inner.dialog.close).toBe("Fermer")
    expect(inner.sheet.close).toBe("Zamknij")
  })

  it("takes a function for a string that names something", () => {
    const labels = withLabels(LABELS, {
      fileUpload: { remove: (file) => `Retirer ${file}` },
    })
    expect(labels.fileUpload.remove("photo.png")).toBe("Retirer photo.png")
    expect(LABELS.fileUpload.remove("photo.png")).toBe("Remove photo.png")
  })
})
