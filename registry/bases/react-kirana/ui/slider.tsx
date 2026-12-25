"use client"

import type * as React from "react"

import { props as styleProps } from "@kirana-style/core"
import { Slider as SliderPrimitive } from "@kirana-ui/react/slider"

import type { Sx } from "../../../lib/sx"
import { slider } from "../../../styles/slider.styles"

function Slider({
  sx,
  defaultValue,
  value,
  min = 0,
  max = 100,
  ...props
}: Omit<React.ComponentProps<typeof SliderPrimitive.Root>, "className"> & {
  sx?: Sx | undefined
}) {
  // A thumb per value of a list and one for one number; given neither, two, for `[min, max]`.
  const given = value ?? defaultValue
  const thumbs = Array.isArray(given)
    ? given.length
    : given === undefined
      ? 2
      : 1

  return (
    <SliderPrimitive.Root
      data-slot="slider"
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      thumbAlignment="edge"
      {...props}
      {...styleProps(slider.root, sx)}
    >
      <SliderPrimitive.Control {...styleProps(slider.control)}>
        <SliderPrimitive.Track
          data-slot="slider-track"
          {...styleProps(slider.track)}
        >
          <SliderPrimitive.Indicator
            data-slot="slider-range"
            {...styleProps(slider.range)}
          />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbs }, (_, index) => (
          <SliderPrimitive.Thumb
            data-slot="slider-thumb"
            key={index}
            {...styleProps(slider.thumb)}
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

export { Slider }
