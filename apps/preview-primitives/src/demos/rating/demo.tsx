import { Rating } from "@kirana-ui/react/rating"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

/** A star, in the icons' geometry: drawn twice in each item, empty and filled over it. */
const star = (props: { className?: string }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}
  >
    <path d="M8 2.25l1.84 3.73 4.12.6-2.98 2.9.7 4.1L8 11.63l-3.68 1.95.7-4.1-2.98-2.9 4.12-.6z" />
  </svg>
)

export default function Demo({
  s,
}: {
  s: Styles<"field" | "label" | "root" | "star" | "empty" | "full" | "hint">
}) {
  const [stars, setStars] = useState(3.5)

  return (
    <div {...s.field}>
      <span aria-hidden="true" {...s.label}>
        How was your stay?
      </span>
      <Rating.Root
        allowHalf
        value={stars}
        onValueChange={(next: number) => setStars(next)}
        aria-label="How was your stay?"
        {...s.root}
      >
        <Rating.Items>
          {(place) => (
            <Rating.Item place={place} {...s.star}>
              {star(s.empty)}
              {star(s.full)}
            </Rating.Item>
          )}
        </Rating.Items>
      </Rating.Root>
      <p {...s.hint}>
        {stars === 0 ? "No stars yet." : `${stars} out of 5 stars.`}
      </p>
    </div>
  )
}
