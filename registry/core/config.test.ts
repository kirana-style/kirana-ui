import { describe, expect, it } from "vite-plus/test"

import {
  AXES,
  BASE_COLORS,
  DEFAULT_DESIGN_SYSTEM,
  FONTS,
  FONT_INFO,
  FRAMEWORKS,
  FRAMEWORK_BASES,
  RADII,
  RADIUS_VALUES,
  STYLES,
  STYLE_INFO,
  defaultBaseOn,
  defaultBases,
  resolveDesignSystem,
  themesFor,
} from "./config"

describe("the axes", () => {
  it("default to each list's first value, and the base to Kirana Primitives", () => {
    for (const [axis, values] of Object.entries(AXES))
      if (axis !== "base")
        expect(DEFAULT_DESIGN_SYSTEM[axis as keyof typeof AXES]).toBe(values[0])
    expect(DEFAULT_DESIGN_SYSTEM.base).toBe("kirana")
  })

  it("offer Kirana Primitives first on every framework", () => {
    for (const bases of Object.values(FRAMEWORK_BASES))
      expect(bases[0]).toBe("kirana")
  })

  it("default each runtime to the first base that runs on it", () => {
    for (const framework of FRAMEWORKS)
      expect(defaultBaseOn(framework)).toBe(
        framework === "solid" ? "ark" : "kirana"
      )
    expect(defaultBaseOn("solid", "solid2")).toBe("kirana")
  })

  it("list each runtime's default once, Kirana Primitives first", () => {
    for (const framework of FRAMEWORKS)
      expect(defaultBases(framework)).toEqual(
        framework === "solid" ? ["kirana", "ark"] : ["kirana"]
      )
  })

  it("describe every value they list", () => {
    expect(Object.keys(STYLE_INFO)).toEqual([...STYLES])
    expect(Object.keys(FONT_INFO)).toEqual([...FONTS])
    expect(Object.keys(RADIUS_VALUES)).toEqual([...RADII])
    expect(Object.keys(FRAMEWORK_BASES)).toEqual([...FRAMEWORKS])
  })

  it("name every value once", () => {
    for (const values of Object.values(AXES))
      expect(new Set(values).size).toBe(values.length)
  })

  it("give radii as lengths, so a corner can multiply them", () => {
    for (const value of Object.values(RADIUS_VALUES))
      expect(value).toMatch(/^\d+(\.\d+)?rem$/)
  })
})

describe("themesFor", () => {
  it("allows the base colour itself and every hue, never another base colour", () => {
    const themes = themesFor("stone")
    expect(themes).toContain("stone")
    expect(themes).toContain("blue")
    for (const other of BASE_COLORS.filter((color) => color !== "stone"))
      expect(themes).not.toContain(other)
  })
})

describe("resolveDesignSystem", () => {
  it("fills every axis from the defaults", () => {
    expect(resolveDesignSystem({})).toEqual({
      system: DEFAULT_DESIGN_SYSTEM,
      unknown: [],
    })
  })

  it("reports an unknown value and keeps the default", () => {
    const { system, unknown } = resolveDesignSystem({
      font: "comic-sans",
      menuAccent: "loud",
    })
    expect(unknown).toEqual(["font", "menuAccent"])
    expect(system.font).toBe("inter")
    expect(system.menuAccent).toBe("subtle")
  })

  it("gives a framework one of its own bases", () => {
    expect(
      resolveDesignSystem({ framework: "solid", base: "base" }).system.base
    ).toBe("kirana")
    expect(
      resolveDesignSystem({ framework: "react", base: "ark" }).system.base
    ).toBe("kirana")
    expect(
      resolveDesignSystem({ framework: "vue", base: "reka" }).system.base
    ).toBe("reka")
    expect(
      resolveDesignSystem({ framework: "react", base: "aria" }).system.base
    ).toBe("aria")
  })

  it("keeps the theme and the chart colour to the base colour or a hue", () => {
    const { system } = resolveDesignSystem({
      baseColor: "stone",
      theme: "neutral",
      chartColor: "zinc",
    })
    expect(system.theme).toBe("stone")
    expect(system.chartColor).toBe("stone")
    const hue = resolveDesignSystem({
      baseColor: "stone",
      theme: "blue",
      chartColor: "zinc",
    }).system
    expect(hue.chartColor).toBe("stone")
  })

  it("keeps the radius as chosen whatever the style, as shadcn/ui's site does", () => {
    // Lyra and Sera are square and Rhea has no large radius in the stylesheet, so the choice
    // survives a change of style.
    for (const style of ["lyra", "sera", "rhea"])
      expect(
        resolveDesignSystem({ style, radius: "large" }).system.radius
      ).toBe("large")
  })

  it("stores a heading font that is the body font as inherit", () => {
    expect(
      resolveDesignSystem({ font: "geist", fontHeading: "geist" }).system
        .fontHeading
    ).toBe("inherit")
    expect(
      resolveDesignSystem({ font: "geist", fontHeading: "inter" }).system
        .fontHeading
    ).toBe("inter")
  })

  it("makes the bold accent subtle on a translucent menu", () => {
    expect(
      resolveDesignSystem({
        menuColor: "inverted-translucent",
        menuAccent: "bold",
      }).system.menuAccent
    ).toBe("subtle")
    expect(
      resolveDesignSystem({ menuColor: "inverted", menuAccent: "bold" }).system
        .menuAccent
    ).toBe("bold")
  })
})
