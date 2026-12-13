import type { DataGridSort } from "@kirana-ui/react"
import { DataGrid } from "@kirana-ui/react/data-grid"
import { useState } from "react"

import type { Styles } from "../../styled.ts"

const FILES = [
  { name: "Report.pdf", size: 240, modified: "9 Dec" },
  { name: "Photo.jpg", size: 820, modified: "4 Dec" },
  { name: "Notes.txt", size: 3, modified: "28 Nov" },
  { name: "Budget.xlsx", size: 56, modified: "21 Nov" },
]

// The columns a press on their header sorts by.
const SORTABLE = [
  { column: "name", label: "Name" },
  { column: "size", label: "Size" },
]

// A sortable header's chevron: up or down as its column is sorted, both while it is not.
const CHEVRONS = {
  ascending: "M4 10l4-4 4 4",
  descending: "M4 6l4 4 4-4",
  none: "M5 6l3-3 3 3M5 10l3 3 3-3",
}

export default function Demo({
  s,
}: {
  s: Styles<
    | "stack"
    | "root"
    | "row"
    | "column"
    | "heading"
    | "icon"
    | "cell"
    | "box"
    | "hint"
  >
}) {
  const [picks, setPicks] = useState(["Notes.txt"])
  const [sort, setSort] = useState<DataGridSort>({
    column: "name",
    direction: "ascending",
  })
  // The grid says which sort was asked for; the rows it draws are sorted here.
  const rows = [...FILES].sort((a, b) => {
    const order =
      sort.column === "size" ? a.size - b.size : a.name.localeCompare(b.name)
    return sort.direction === "ascending" ? order : -order
  })
  // The box in the header: a tick when every file is chosen, a dash while some are.
  const every = picks.length === FILES.length
  const some = picks.length > 0 && !every

  return (
    <div {...s.stack}>
      <DataGrid.Root
        aria-label="Files"
        selectionMode="multiple"
        selectedValue={picks}
        onSelectedChange={(next) => setPicks(next)}
        sort={sort}
        onSortChange={(next) => setSort(next)}
        {...s.root}
      >
        <DataGrid.Header>
          <DataGrid.Row>
            <DataGrid.ColumnHeader {...s.column}>
              <DataGrid.SelectAll {...s.box}>
                {every && (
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
                )}
                {some && (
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
                    <path d="M3.5 8h9" />
                  </svg>
                )}
              </DataGrid.SelectAll>
            </DataGrid.ColumnHeader>
            {SORTABLE.map(({ column, label }) => (
              <DataGrid.ColumnHeader
                key={column}
                column={column}
                sortable
                {...s.column}
              >
                <span {...s.heading}>
                  {label}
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
                    {...s.icon}
                  >
                    <path
                      d={
                        CHEVRONS[
                          sort.column === column ? sort.direction : "none"
                        ]
                      }
                    />
                  </svg>
                </span>
              </DataGrid.ColumnHeader>
            ))}
            <DataGrid.ColumnHeader {...s.column}>
              Modified
            </DataGrid.ColumnHeader>
          </DataGrid.Row>
        </DataGrid.Header>
        <DataGrid.Body>
          {rows.map((file) => (
            <DataGrid.Row key={file.name} value={file.name} {...s.row}>
              <DataGrid.Cell {...s.cell}>
                <DataGrid.SelectRow
                  aria-label={`Select ${file.name}`}
                  {...s.box}
                >
                  {picks.includes(file.name) && (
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
                  )}
                </DataGrid.SelectRow>
              </DataGrid.Cell>
              <DataGrid.Cell {...s.cell}>{file.name}</DataGrid.Cell>
              <DataGrid.Cell {...s.cell}>{file.size} KB</DataGrid.Cell>
              <DataGrid.Cell {...s.cell}>{file.modified}</DataGrid.Cell>
            </DataGrid.Row>
          ))}
        </DataGrid.Body>
      </DataGrid.Root>
      <p {...s.hint}>
        {picks.length} of {FILES.length} files chosen
      </p>
    </div>
  )
}
