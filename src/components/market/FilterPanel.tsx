import { getFilterableColumns, FilterField } from '@/utils/columnConfig'

export interface FilterConfig {
    field: FilterField
    operator: 'gt' | 'lt' | 'gte' | 'lte' | 'eq'
    value: string
    id: string
}

interface FilterPanelProps {
    showFilterPanel: boolean
    addFilter: () => void
    filters: FilterConfig[]
    clearAllFilters: () => void
    updateFilter: (id: string, updates: Partial<FilterConfig>) => void
    operatorLabels: Record<string, string>
    removeFilter: (id: string) => void
}

const OPERATOR_LABELS = {
    gt: '>',
    lt: '<',
    gte: '≥',
    lte: '≤',
    eq: '='
}

export default function FilterPanel({
    showFilterPanel,
    addFilter,
    filters,
    clearAllFilters,
    updateFilter,
    operatorLabels = OPERATOR_LABELS,
    removeFilter
}: FilterPanelProps) {
    const filterableColumns = getFilterableColumns()

    if (!showFilterPanel) return null

    return (
        <div className="bg-gray-900 border border-orange-600 p-3 mb-2">
            <div className="flex justify-between items-center mb-2">
                <div className="bg-orange-500 text-black px-2 py-1 text-xs font-bold">
                    FILTER CONFIGURATION
                </div>
                <div className="flex space-x-1">
                    <button
                        onClick={addFilter}
                        className="bg-green-700 hover:bg-green-800 text-white px-2 py-1 font-bold text-xs"
                    >
                        + ADD
                    </button>
                    {filters.length > 0 && (
                        <button
                            onClick={clearAllFilters}
                            className="bg-red-700 hover:bg-red-800 text-white px-2 py-1 font-bold text-xs"
                        >
                            CLEAR ALL
                        </button>
                    )}
                </div>
            </div>
            {filters.length === 0 ? (
                <p className="text-gray-500 text-xs">NO FILTERS ACTIVE - CLICK "ADD" TO CREATE</p>
            ) : (
                <div className="space-y-2">
                    {filters.map((filter) => (
                        <div key={filter.id} className="flex gap-2 items-center bg-black p-2 border border-gray-700">
                            <select
                                value={filter.field}
                                onChange={(e) => updateFilter(filter.id, { field: e.target.value as FilterField })}
                                className="bg-gray-800 border border-orange-600 px-2 py-1 text-orange-400 text-xs focus:border-yellow-400 focus:outline-none"
                            >
                                {filterableColumns.map((col) => (
                                    <option key={col.key} value={col.key}>
                                        {col.label}
                                    </option>
                                ))}
                            </select>
                            <select
                                value={filter.operator}
                                onChange={(e) => updateFilter(filter.id, { operator: e.target.value as FilterConfig['operator'] })}
                                className="bg-gray-800 border border-orange-600 px-2 py-1 text-orange-400 text-xs focus:border-yellow-400 focus:outline-none"
                            >
                                {Object.entries(operatorLabels).map(([value, label]) => (
                                    <option key={value} value={value}>
                                        {label}
                                    </option>
                                ))}
                            </select>
                            <input
                                type="text"
                                value={filter.value ? Number(filter.value).toLocaleString() : ''}
                                onChange={(e) => {
                                    // Remove commas and non-numeric characters except for decimals
                                    const rawValue = e.target.value.replace(/[^\d.]/g, '');
                                    updateFilter(filter.id, { value: rawValue });
                                }}
                                placeholder="VALUE"
                                className="bg-gray-800 border border-orange-600 px-2 py-1 text-orange-400 text-xs focus:border-yellow-400 focus:outline-none w-32"
                            />
                            <button
                                onClick={() => removeFilter(filter.id)}
                                className="bg-red-700 hover:bg-red-800 text-white px-2 py-1 font-bold text-xs"
                            >
                                X
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}