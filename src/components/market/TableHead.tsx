import { COLUMN_DEFINITIONS } from '@/utils/columnConfig'

interface TableHeadProps {
  columnVisibility: Record<string, boolean>
  handleSort: (key: string) => void
  sortKey: string
  sortAsc: boolean
}

export default function TableHead({ 
  columnVisibility, 
  handleSort, 
  sortKey, 
  sortAsc 
}: TableHeadProps) {
  return (
    <thead className="bg-gray-800 text-orange-300">
      <tr>
        {COLUMN_DEFINITIONS.map((col) => {
          if (!columnVisibility[col.key]) return null
          
          return (
            <th
              key={col.key}
              onClick={() => handleSort(col.sortKey)}
              className={`px-2 py-1 text-${col.align} border-r border-orange-600 cursor-pointer hover:bg-gray-700`}
            >
              {col.label.toUpperCase()} {sortKey === col.sortKey && (sortAsc ? '▲' : '▼')}
            </th>
          )
        })}
        <th className="px-2 py-1 text-center">ACTION</th>
      </tr>
    </thead>
  )
}