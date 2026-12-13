import { SortableList } from "@kirana-ui/react/sortable-list"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

const TASKS = [
  "Write the post",
  "Add the pictures",
  "Ask for a review",
  "Publish it",
]

export default function Demo({
  s,
}: {
  s: Styles<"list" | "item" | "handle" | "status">
}) {
  const [tasks, setTasks] = useState(TASKS)

  return (
    <SortableList.Root
      handle
      // The order is the demo's own: a dropped task moves in it, and the list follows.
      onMove={(move) =>
        setTasks((now) => {
          const next = [...now]
          const [task] = next.splice(move.from, 1)
          next.splice(move.to, 0, task)
          return next
        })
      }
    >
      <SortableList.List aria-label="Tasks, in order" {...s.list}>
        {tasks.map((task) => (
          <SortableList.Item key={task} value={task} {...s.item}>
            <SortableList.Handle aria-label={`Move ${task}`} {...s.handle}>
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
                <circle cx="5.5" cy="3.5" r="0.75" />
                <circle cx="10.5" cy="3.5" r="0.75" />
                <circle cx="5.5" cy="8" r="0.75" />
                <circle cx="10.5" cy="8" r="0.75" />
                <circle cx="5.5" cy="12.5" r="0.75" />
                <circle cx="10.5" cy="12.5" r="0.75" />
              </svg>
            </SortableList.Handle>
            {task}
          </SortableList.Item>
        ))}
      </SortableList.List>
      <SortableList.Status {...s.status} />
    </SortableList.Root>
  )
}
