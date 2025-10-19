// columnConfig.ts - Centralized column definitions

export interface ColumnDefinition {
	key: string
	label: string
	sortKey: string
	filterable: boolean
	align: 'left' | 'right' | 'center'
	getValue: (item: any, npc: any) => number | string | null
	render: (item: any, npc: any, formatCurrency: any) => React.ReactNode
	className?: string
}

export const COLUMN_DEFINITIONS: ColumnDefinition[] = [
	{
		key: 'id',
		label: 'PRODUCT ID',
		sortKey: 'product_id',
		filterable: false,
		align: 'left',
		getValue: (item) => item.product_id,
		render: (item) => (
			<span className="text-cyan-400 font-bold">{item.product_id}</span>
		)
	},
	{
		key: 'buyPrice',
		label: 'BUY PRICE',
		sortKey: 'buyPrice',
		filterable: true,
		align: 'right',
		getValue: (item) => item.quick_status.buyPrice,
		render: (item, npc, formatCurrency) => (
			<span className="text-white">{formatCurrency(item.quick_status.buyPrice)}</span>
		)
	},
	{
		key: 'sellPrice',
		label: 'SELL PRICE',
		sortKey: 'sellPrice',
		filterable: true,
		align: 'right',
		getValue: (item) => item.quick_status.sellPrice,
		render: (item, npc, formatCurrency) => (
			<span className="text-white">{formatCurrency(item.quick_status.sellPrice)}</span>
		)
	},
	{
		key: 'spread',
		label: 'SPREAD',
		sortKey: 'spread',
		filterable: true,
		align: 'right',
		getValue: (item) => ((item.quick_status.buyPrice* 0.98875) - item.quick_status.sellPrice),
		render: (item, npc, formatCurrency) => (
			<span className="text-white">{((item.quick_status.buyPrice* 0.98875) - item.quick_status.sellPrice).toFixed(2)}</span>
		)
	},
	{
		key: 'spreadSellPriceRatio',
		label: 'SPREAD / PRICE',
		sortKey: 'spreadSellPriceRatio',
		filterable: true,
		align: 'right',
		getValue: (item) => (((item.quick_status.buyPrice - item.quick_status.sellPrice) * 0.98875) / item.quick_status.sellPrice),
		render: (item, npc, formatCurrency) => (
			<span className="text-white">{formatCurrency((((item.quick_status.buyPrice - item.quick_status.sellPrice) * 0.98875) / item.quick_status.sellPrice))}</span>
		)
	},
	{
		key: 'npcSellPrice',
		label: 'NPC PRICE',
		sortKey: 'npcSellPrice',
		filterable: true,
		align: 'right',
		getValue: (item, npc) => npc[item.product_id] || null,
		render: (item, npc, formatCurrency) => (
			<span className="text-white">
				{npc[item.product_id] ? formatCurrency(npc[item.product_id]) : 'N/A'}
			</span>
		)
	},
	{
		key: 'npcMargin',
		label: 'NPC MARGIN',
		sortKey: 'npcMargin',
		filterable: true,
		align: 'right',
		getValue: (item, npc) => {
			return npc[item.product_id] ? npc[item.product_id] - item.quick_status.sellPrice : 0
		},
		render: (item, npc, formatCurrency) => {
			const npcMargin = npc[item.product_id]
				? npc[item.product_id] - item.quick_status.sellPrice
				: 0
			const color = npc[item.product_id]
				? npcMargin > 0
					? 'text-green-400'
					: npcMargin < 0
						? 'text-red-400'
						: 'text-gray-400'
				: 'text-white'
			return (
				<span className={`font-bold ${color}`}>
					{npc[item.product_id] ? formatCurrency(npcMargin) : 'N/A'}
				</span>
			)
		}
	},
	{
		key: 'npcMarginRatio',
		label: 'BZ ▶ NPC',
		sortKey: 'npcMarginRatio',
		filterable: true,
		align: 'right',
		getValue: (item, npc) => {
			return npc[item.product_id] ? (npc[item.product_id] / item.quick_status.sellPrice) * 100 : 0
		},
		render: (item, npc, formatCurrency) => {
			const npcMargin = npc[item.product_id]
				? npc[item.product_id] / item.quick_status.sellPrice
				: 0
			const color = npc[item.product_id]
				? npcMargin > 0
					? 'text-green-400'
					: npcMargin < 0
						? 'text-red-400'
						: 'text-gray-400'
				: 'text-white'
			return (
				<span className={`font-bold ${color}`}>
					{npc[item.product_id] ? (npcMargin * 100).toFixed(2) + "%" : 'N/A'}
				</span>
			)
		}
	},
	{
		key: 'buyMovingWeek',
		label: 'Instabuys 7D',
		sortKey: 'buyMovingWeek',
		filterable: true,
		align: 'right',
		getValue: (item) => item.quick_status.buyMovingWeek,
		render: (item, npc, formatCurrency) => (
			<span className="text-cyan-400 font-bold">
				{formatCurrency(item.quick_status.buyMovingWeek)}
			</span>
		)
	}, 
	{
		key: 'sellMovingWeek',
		label: 'Instasells 7D',
		sortKey: 'sellMovingWeek',
		filterable: true,
		align: 'right',
		getValue: (item) => item.quick_status.sellMovingWeek,
		render: (item, npc, formatCurrency) => (
			<span className="text-cyan-400 font-bold">
				{formatCurrency(item.quick_status.sellMovingWeek)}
			</span>
		)
	}
]

// Helper to get filterable columns
export const getFilterableColumns = () =>
	COLUMN_DEFINITIONS.filter(col => col.filterable)

// Helper to create default column visibility
export const getDefaultColumnVisibility = () =>
	COLUMN_DEFINITIONS.reduce((acc, col) => ({
		...acc,
		[col.key]: false
	}), {} as Record<string, boolean>)

// Helper to get field labels for filters
export const getFieldLabels = () =>
	getFilterableColumns().reduce((acc, col) => ({
		...acc,
		[col.key]: col.label
	}), {} as Record<string, string>)

// Type definitions
export type ColumnKey = typeof COLUMN_DEFINITIONS[number]['key']
export type FilterField = Extract<ColumnKey, 'buyPrice' | 'sellPrice' | 'npcSellPrice' | 'npcMargin' | 'buyMovingWeek'>