import { COLUMN_DEFINITIONS } from '@/utils/columnConfig'
import { Order, OrderBookEntry } from '@/utils/orderBookConfig'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea } from 'recharts'
import { ExternalLink, Book } from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import React from 'react'

interface VolumeListing {
	amount: number
	pricePerUnit: number
	orders: number
}

interface QuickStatus {
	productId: string
	sellPrice: number
	sellVolume: number
	sellMovingWeek: number
	sellOrders: number
	buyPrice: number
	buyVolume: number
	buyMovingWeek: number
	buyOrders: number
}

interface Product {
	product_id: string
	sell_summary: VolumeListing[]
	buy_summary: VolumeListing[]
	quick_status: QuickStatus
}

type ItemData = {
	[key: string]: number
}

interface TableBodyProps {
	sortedData: Product[]
	npc: ItemData
	columnVisibility: Record<string, boolean>
	formatCurrency: (input: number | bigint, compact?: boolean) => string
	setNewOrder: React.Dispatch<React.SetStateAction<Order>>
	setActiveTab: React.Dispatch<React.SetStateAction<string>>
	orderbook: OrderBookEntry[]
}
export default function TableBody({
	sortedData,
	npc,
	columnVisibility,
	formatCurrency,
	setNewOrder,
	setActiveTab,
	orderbook
}: TableBodyProps) {
	const [expandedRow, setExpandedRow] = useState<string | null>(null)

	const getDepthChartData = (product: Product) => {
		const buyOrders = [...product.buy_summary]
			.sort((a, b) => b.pricePerUnit - a.pricePerUnit)
			.slice(0, 20)

		const sellOrders = [...product.sell_summary]
			.sort((a, b) => a.pricePerUnit - b.pricePerUnit)
			.slice(0, 20)

		let cumulativeBuyVolume = 0
		const buyData = buyOrders.map(order => {
			cumulativeBuyVolume += order.amount
			return {
				price: order.pricePerUnit,
				buyDepth: cumulativeBuyVolume,
				sellDepth: null
			}
		}).reverse()

		let cumulativeSellVolume = 0
		const sellData = sellOrders.map(order => {
			cumulativeSellVolume += order.amount
			return {
				price: order.pricePerUnit,
				buyDepth: null,
				sellDepth: cumulativeSellVolume
			}
		})

		return [...buyData, ...sellData].sort((a, b) => a.price - b.price)
	}

	const getPlayerOrders = (productId: string) => {
		return orderbook.filter(order =>
			order.item === productId &&
			(order.status === 'WORKING' || order.status === 'PARTIAL')
		)
	}

	const getPlayerOrderBars = (product: Product, playerOrders: OrderBookEntry[]) => {
		// Group orders by price to stack them
		const ordersByPrice = playerOrders.reduce((acc, order) => {
			const key = `${order.price}-${order.type}`
			if (!acc[key]) {
				acc[key] = []
			}
			acc[key].push(order)
			return acc
		}, {} as Record<string, OrderBookEntry[]>)

		return Object.entries(ordersByPrice).map(([key, orders]) => {
			const totalAmount = orders.reduce((sum, o) => sum + o.amount, 0)
			return {
				price: orders[0].price,
				type: orders[0].type,
				amount: totalAmount,
				count: orders.length,
				orders: orders
			}
		})
	}

	const DetailsRow = memo(({ product }: { product: Product }) => {
		const depthData = useMemo(() => getDepthChartData(product), [product.product_id])
		const playerOrders = useMemo(() => getPlayerOrders(product.product_id), [product.product_id, orderbook])
		const playerOrderBars = useMemo(() => getPlayerOrderBars(product, playerOrders), [product.product_id, playerOrders])

		// Calculate max depth for scaling player orders
		const maxDepth = useMemo(() => {
			return Math.max(
				...depthData.map(d => Math.max(d.buyDepth || 0, d.sellDepth || 0)),
				1
			)
		}, [depthData])

		return (
			<tr className="bg-black border-t-2 border-orange-600">
				<td colSpan={Object.keys(columnVisibility).filter(k => columnVisibility[k]).length + 1} className="p-0">
					<div className="p-3 bg-gray-950">
						<div className="bg-orange-500 text-black px-2 py-1 text-xs font-bold mb-3 flex items-center justify-between">
							<span>{product.product_id} - ORDER DEPTH</span>
							<a
								href={`https://wiki.hypixel.net/index.php?title=${product.product_id}`}
								target="_blank"
								rel="noopener noreferrer"
								className="flex items-center gap-1 bg-black text-orange-400 hover:bg-gray-900 px-2 py-0.5 text-xs font-bold border border-orange-600"
							>
								<Book size={12} />
								WIKI
								<ExternalLink size={10} />
							</a>
						</div>



						<div className="bg-black border border-orange-600 p-3">
							<ResponsiveContainer width="100%" height={400}>
								<AreaChart data={depthData}>
									<defs>
										<linearGradient id="buyGradient" x1="0" y1="0" x2="0" y2="1">
											<stop offset="5%" stopColor="#10B981" stopOpacity={0.8} />
											<stop offset="95%" stopColor="#10B981" stopOpacity={0.1} />
										</linearGradient>
										<linearGradient id="sellGradient" x1="0" y1="0" x2="0" y2="1">
											<stop offset="5%" stopColor="#EF4444" stopOpacity={0.8} />
											<stop offset="95%" stopColor="#EF4444" stopOpacity={0.1} />
										</linearGradient>
									</defs>
									<CartesianGrid strokeDasharray="3 3" stroke="#ea580c" />
									<XAxis
										dataKey="price"
										stroke="#fb923c"
										tickFormatter={(value) => formatCurrency(value, true)}
										domain={['dataMin', 'dataMax']}
									/>
									<YAxis
										stroke="#fb923c"
										tickFormatter={(value) => formatCurrency(value, true)}
									/>
									<Tooltip
										contentStyle={{ backgroundColor: '#000000', border: '1px solid #ea580c', color: '#fb923c' }}
										formatter={(value: any) => [formatCurrency(value), value !== null ? (value === depthData.find(d => d.buyDepth === value)?.buyDepth ? 'Buy Depth' : 'Sell Depth') : '']}
										labelFormatter={(label) => `Price: ${formatCurrency(label)}`}
									/>
									<Area
										type="stepAfter"
										dataKey="buyDepth"
										stroke="#10B981"
										strokeWidth={2}
										fill="url(#buyGradient)"
										connectNulls={false}
										isAnimationActive={false}
									/>
									<Area
										type="stepBefore"
										dataKey="sellDepth"
										stroke="#EF4444"
										strokeWidth={2}
										fill="url(#sellGradient)"
										connectNulls={false}
										isAnimationActive={false}
									/>
									{playerOrderBars.map((orderBar, idx) => {
										const isBuy = orderBar.type === 'BUY @ MARKET'
										const barHeight = (orderBar.amount / maxDepth) * maxDepth * 0.1
										return (
											<ReferenceArea
												key={`line-${idx}`}
												x1={orderBar.price - 100}
												x2={orderBar.price}
												y1={barHeight}
												y2={barHeight}
												stroke='white'
											/>
										)
										// return (
										//   <ReferenceLine
										//     key={`line-${idx}`}
										//     x={orderBar.price}
										//     stroke={isBuy ? '#3B82F6' : '#A855F7'}
										//     strokeWidth={3}
										//     strokeDasharray="0"
										//     segment={[
										//       { x: orderBar.price, y: 0 },
										//       { x: orderBar.price + 100, y: barHeight }
										//     ]}
										//     label={{ 
										//       value: `${isBuy ? 'BUY' : 'SELL'} x${orderBar.count}`, 
										//       fill: isBuy ? '#3B82F6' : '#A855F7', 
										//       fontSize: 10,
										//       position: 'top'
										//     }}
										//     ifOverflow="extendDomain"
										//   />
										// )
									})}
								</AreaChart>
							</ResponsiveContainer>
						</div>

						<div className="mt-3 flex gap-4 text-xs">
							<div className="flex items-center gap-2">
								<div className="w-4 h-4 bg-green-500"></div>
								<span className="text-orange-300 font-bold">BUY ORDERS (CUMULATIVE)</span>
							</div>
							<div className="flex items-center gap-2">
								<div className="w-4 h-4 bg-red-500"></div>
								<span className="text-orange-300 font-bold">SELL ORDERS (CUMULATIVE)</span>
							</div>
							{playerOrders.length > 0 && (
								<>
									{playerOrders.some(o => o.type === 'BUY @ MARKET') && (
										<div className="flex items-center gap-2">
											<div className="w-1 h-4 bg-blue-500"></div>
											<span className="text-orange-300 font-bold">YOUR BUY ORDERS ({playerOrders.filter(o => o.type === 'BUY @ MARKET').length})</span>
										</div>
									)}
									{playerOrders.some(o => o.type === 'SELL @ MARKET') && (
										<div className="flex items-center gap-2">
											<div className="w-1 h-4 bg-purple-500"></div>
											<span className="text-orange-300 font-bold">YOUR SELL ORDERS ({playerOrders.filter(o => o.type === 'SELL @ MARKET').length})</span>
										</div>
									)}
								</>
							)}
						</div>
						<div className="bg-orange-500 text-black px-2 py-1 mt-4 text-xs font-bold mb-2">
							{product.product_id} - METRICS
						</div>
						<div className="bg-black border border-orange-600 p-3">
							<div className="grid grid-cols-4 gap-3 text-xs">
								<div>
									<div className="text-orange-300 mb-1 font-bold">SPREAD BREAKEVEN</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-cyan-400 font-bold">
										{(product.quick_status.buyPrice * 0.98875).toFixed(2)}
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">SPREAD (Profit / Flip)</div>
									<div className={`bg-gray-950 border border-gray-700 px-2 py-1 font-bold ${(product.quick_status.buyPrice * 0.98875) - product.quick_status.sellPrice > 0
											? 'text-green-400'
											: 'text-red-400'
										}`}>
										{formatCurrency((product.quick_status.buyPrice * 0.98875) - (product.quick_status.sellPrice - 0.01))}
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">Spread ROI %</div>
									<div className={`bg-gray-950 border border-gray-700 px-2 py-1 font-bold ${((product.quick_status.buyPrice * 0.98875) - product.quick_status.sellPrice) / product.quick_status.sellPrice > 0
											? 'text-green-400'
											: 'text-red-400'
										}`}>
										{(((product.quick_status.buyPrice * 0.98875) - (product.quick_status.sellPrice - 0.01)) / product.quick_status.sellPrice * 100).toFixed(2)}%
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">VELOCITY RATIO</div>
									<div className={`bg-gray-950 border border-gray-700 px-2 py-1 ${(product.quick_status.sellMovingWeek / Math.max(product.quick_status.buyMovingWeek, 1)) > 1 ?
										'text-green-400' 
										: 'text-red-400'} font-bold`}>
										{(product.quick_status.sellMovingWeek / Math.max(product.quick_status.buyMovingWeek, 1)).toFixed(2)}
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">BUY LIQUIDITY</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-white font-bold">
										{formatCurrency(product.quick_status.buyVolume)}
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">SELL LIQUIDITY</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-white font-bold">
										{formatCurrency(product.quick_status.sellVolume)}
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">LIQUIDITY IMBAL</div>
									<div className={`bg-gray-950 border border-gray-700 px-2 py-1 font-bold ${product.quick_status.buyVolume > product.quick_status.sellVolume
											? 'text-green-400'
											: product.quick_status.buyVolume < product.quick_status.sellVolume
												? 'text-red-400'
												: 'text-gray-400'
										}`}>
										{((product.quick_status.buyVolume - product.quick_status.sellVolume) /
											Math.max(product.quick_status.buyVolume + product.quick_status.sellVolume, 1) * 100).toFixed(1)}%
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">CAPITAL REQUIRED</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-yellow-400 font-bold">
										{formatCurrency(product.quick_status.sellPrice)}
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">ORDER DEPTH (BUY)</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-white font-bold">
										{product.quick_status.buyOrders} Orders
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">ORDER DEPTH (SELL)</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-white font-bold">
										{product.quick_status.sellOrders} Orders
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">TURNOVER 7D</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-cyan-400 font-bold">
										{formatCurrency(product.quick_status.sellMovingWeek + product.quick_status.buyMovingWeek)}
									</div>
								</div>
								<div>
									<div className="text-orange-300 mb-1 font-bold">AVG ORDER SIZE</div>
									<div className="bg-gray-950 border border-gray-700 px-2 py-1 text-white font-bold">
										{formatCurrency(product.quick_status.buyVolume / Math.max(product.quick_status.buyOrders, 1))}
									</div>
								</div>
							</div>
						</div>
					</div>
				</td>
			</tr>
		)
	}, (prevProps, nextProps) => {
		return prevProps.product.product_id === nextProps.product.product_id
	})

	return (
		<tbody>
			{sortedData.map((item, index) => (
				<React.Fragment key={index}>
					<tr
						key={item.product_id}
						className={`hover:bg-gray-900 ${index % 2 === 0 ? 'bg-gray-950' : 'bg-black'}`}
					>
						{COLUMN_DEFINITIONS.map((col) => {
							if (!columnVisibility[col.key]) return null

							return (
								<td
									key={col.key}
									className={`px-2 py-1 border-r border-gray-700 text-${col.align}`}
								>
									{col.render(item, npc, formatCurrency)}
								</td>
							)
						})}
						<td className="px-2 py-1 text-center flex flex-row gap-1">
							<button
								onClick={() => {
									setNewOrder({
										item: item.product_id,
										type: 'BUY @ MARKET',
										price: item.quick_status.sellPrice,
										amount: 1,
										total: item.quick_status.sellPrice
									})
									setActiveTab('orders')
								}}
								className="bg-green-600 hover:bg-green-700 text-white px-2 py-0.5 font-bold text-xs"
							>
								TRADE
							</button>
							<button
								onClick={() => setExpandedRow(expandedRow === item.product_id ? null : item.product_id)}
								className={`${expandedRow === item.product_id
										? 'bg-blue-600 hover:bg-blue-700'
										: 'bg-gray-600 hover:bg-gray-700'
									} text-white px-2 py-0.5 font-bold text-xs`}
							>
								DETAILS
							</button>
						</td>
					</tr>
					{expandedRow === item.product_id && <DetailsRow product={item} />}
				</React.Fragment>
			))}
		</tbody>
	)
}