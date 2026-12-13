import { Checkbox } from "@kirana-ui/react/checkbox"
import { CheckboxGroup } from "@kirana-ui/react/checkbox-group"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

const TOPICS = [
  { value: "comments", label: "Comments" },
  { value: "mentions", label: "Mentions" },
  { value: "releases", label: "New releases" },
]
const ALL = TOPICS.map((topic) => topic.value)

export default function Demo({
  s,
}: {
  s: Styles<"group" | "option" | "box" | "mark" | "list">
}) {
  // The values of the checked boxes: the parent box above them is read from these.
  const [topics, setTopics] = useState(["comments", "mentions"])
  const some = topics.length > 0 && topics.length < ALL.length
  return (
    <CheckboxGroup
      aria-label="Email me about"
      value={topics}
      onValueChange={setTopics}
      allValues={ALL}
      {...s.group}
    >
      <label {...s.option}>
        <Checkbox.Root parent {...s.box}>
          <Checkbox.Indicator {...s.mark}>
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
            >
              <path d={some ? "M3.5 8h9" : "M3.5 8.5l3 3 6-7"} />
            </svg>
          </Checkbox.Indicator>
        </Checkbox.Root>
        Everything
      </label>
      <div {...s.list}>
        {TOPICS.map((topic) => (
          <label key={topic.value} {...s.option}>
            <Checkbox.Root name="topics" value={topic.value} {...s.box}>
              <Checkbox.Indicator {...s.mark}>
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
                >
                  <path d="M3.5 8.5l3 3 6-7" />
                </svg>
              </Checkbox.Indicator>
            </Checkbox.Root>
            {topic.label}
          </label>
        ))}
      </div>
    </CheckboxGroup>
  )
}
