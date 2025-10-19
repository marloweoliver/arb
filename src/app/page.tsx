"use client"
import PaginationControls from '@/components/market/PaginationControls'
import Blotter from '@/components/orders/Blotter'
import orderBookSummary from '@/components/orders/Summary'
import { formatCurrency } from '@/utils/formatCurrency'
import React, { useState, useEffect, useMemo, useCallback } from 'react'
import {
	COLUMN_DEFINITIONS,
	getDefaultColumnVisibility,
	getFieldLabels,
	ColumnKey,
	FilterField
} from '@/utils/columnConfig'

import FilterPanel, { FilterConfig } from '@/components/market/FilterPanel'
import TableHead from '@/components/market/TableHead'
import TableBody from '@/components/market/TableBody'
import { defaultOrder, OrderBookEntry } from '@/utils/orderBookConfig'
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


const BloombergArbitrageTerminal = () => {
	const [activeTab, setActiveTab] = useState('market')
	const [rawData, setRawData] = useState<Product[]>([])
	const [sortKey, setSortKey] = useState('product_id')
	const [sortAsc, setSortAsc] = useState(true)
	const [npc, setNpc] = useState<ItemData>({})
	const [searchTerm, setSearchTerm] = useState('')
	const [currentTime, setCurrentTime] = useState(new Date())
	const [refreshing, setRefreshing] = useState(false)
	const [showFilterPanel, setShowFilterPanel] = useState(false)
	const [filters, setFilters] = useState<FilterConfig[]>([])
	const [orderBook, setOrderBook] = useState<OrderBookEntry[]>([])
	const [newOrder, setNewOrder] = useState(defaultOrder)
	const [currentPage, setCurrentPage] = useState(1)
	const [itemsPerPage, setItemsPerPage] = useState(25)
	const [columnVisibility, setColumnVisibility] = useState(getDefaultColumnVisibility())

	useEffect(() => {
		const timer = setInterval(() => setCurrentTime(new Date()), 1000)
		return () => clearInterval(timer)
	}, [])

	useEffect(() => {
		const refreshInterval = 5000 // 5000 ms
		const interval = setInterval(() => {
			async function fetchData() {
				setRefreshing(true)
				try {
					const resp = await fetch("https://api.hypixel.net/v2/skyblock/bazaar")
					const data = await resp.json()

					setRawData(prevData => {
						const productsArray = Object.entries(data.products).map(([id, product]: [string, any]) => ({
							...product,
							product_id: id
						}))

						if (JSON.stringify(prevData) !== JSON.stringify(productsArray)) {
							return productsArray
						} else {
							return prevData
						}
					})
				} catch (error) {
					console.error("Failed to fetch bazaar data:", error)
				} finally {
					setRefreshing(false)
				}
			}
			fetchData()
		}, refreshInterval)
		return () => clearInterval(interval)
	}, [])

	// Fetch NPC prices
	useEffect(() => {
		async function fetchData() {
			try {
				const resp = await fetch("https://gitapi.hysky.de/npcprice.json")
				const data = await resp.json()
				setNpc(data)
			} catch (error) {
				console.error("Failed to fetch NPC prices:", error)
			}
		}
		fetchData()
	}, [])

	// Apply filters
	const applyFilters = useCallback((data: Product[]) => {
		if (filters.length === 0) return data

		return data.filter(item => {
			return filters.every(filter => {
				const filterValue = parseFloat(filter.value)
				if (isNaN(filterValue)) return true

				// Find the column definition
				const colDef = COLUMN_DEFINITIONS.find(col => col.key === filter.field)
				if (!colDef) return true

				// Get the value using the column's getValue function
				const itemValue = colDef.getValue(item, npc)
				if (typeof itemValue !== 'number') return true

				// Apply operator
				switch (filter.operator) {
					case 'gt': return itemValue > filterValue
					case 'lt': return itemValue < filterValue
					case 'gte': return itemValue >= filterValue
					case 'lte': return itemValue <= filterValue
					case 'eq': return Math.abs(itemValue - filterValue) < 0.01
					default: return true
				}
			})
		})
	}, [filters, npc])

	// Filter and sort data
	const filteredData = useMemo(() => {
		let data = rawData

		if (searchTerm) {
			data = data.filter(item =>
				item.product_id.toLowerCase().includes(searchTerm.toLowerCase())
			)
		}

		data = applyFilters(data)
		return data
	}, [rawData, searchTerm, applyFilters])

	const sortedData = useMemo(() => {
		if (!filteredData || filteredData.length === 0) return []

		return [...filteredData].sort((a, b) => {
			// Find the column definition
			const colDef = COLUMN_DEFINITIONS.find(col => col.sortKey === sortKey)

			let aValue, bValue
			if (colDef) {
				aValue = colDef.getValue(a, npc)
				bValue = colDef.getValue(b, npc)
			} else {
				aValue = a.product_id
				bValue = b.product_id
			}

			if (typeof aValue === 'string' && typeof bValue === 'string') {
				return sortAsc ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue)
			}

			if (typeof aValue === 'number' && typeof bValue === 'number') {
				return sortAsc ? aValue - bValue : bValue - aValue
			}

			return 0
		})
	}, [filteredData, sortKey, sortAsc, npc])


	const handleSort = useCallback((key: string) => {
		if (key === sortKey) {
			setSortAsc(!sortAsc)
		} else {
			setSortKey(key)
			setSortAsc(true)
		}
	}, [sortKey, sortAsc])

	// Filter management
	const addFilter = () => {
		const firstFilterableField = COLUMN_DEFINITIONS.find(col => col.filterable)?.key as FilterField || 'sellPrice' as FilterField
		setFilters([...filters, {
			field: firstFilterableField,
			operator: 'gt',
			value: '',
			id: Date.now().toString()
		}])
	}

	const removeFilter = (id: string) => {
		setFilters(filters.filter(f => f.id !== id))
	}

	const updateFilter = (id: string, updates: Partial<FilterConfig>) => {
		setFilters(filters.map(f => f.id === id ? { ...f, ...updates } : f))
	}

	const clearAllFilters = () => {
		setFilters([])
	}

	// Order management
	useEffect(() => {
		const price = newOrder.price || 0
		const amount = newOrder.amount || 0
		setNewOrder(prev => ({ ...prev, total: price * amount }))
	}, [newOrder.price, newOrder.amount])

	const addOrder = () => {
		if (newOrder.item && newOrder.price && newOrder.amount) {
			const order: OrderBookEntry = {
				id: orderBook.length + 1,
				item: newOrder.item,
				type: newOrder.type,
				price: newOrder.price,
				amount: newOrder.amount,
				total: newOrder.total,
				status: 'WORKING',
				timestamp: new Date()
			}
			setOrderBook(prev => [order, ...prev])
			setNewOrder(defaultOrder)
		}
	}

	const operatorLabels = {
		gt: '>',
		lt: '<',
		gte: '≥',
		lte: '≤',
		eq: '='
	}

	const totalPages = Math.ceil(sortedData.length / itemsPerPage)
	const startIndex = (currentPage - 1) * itemsPerPage
	const endIndex = startIndex + itemsPerPage
	const paginatedData = sortedData.slice(startIndex, endIndex)

	return (
		<div className="min-h-screen bg-black text-orange-400 font-mono text-sm">
			<div className="bg-gray-900 border-b border-orange-600 px-4 py-2">
				<div className="flex space-x-1">
					<button
						onClick={() => setActiveTab('market')}
						className={`px-3 py-1 text-xs font-bold border ${activeTab === 'market'
							? 'bg-orange-500 text-black border-orange-500'
							: 'bg-black text-orange-400 border-orange-600 hover:bg-orange-900'
							}`}
					>
						<span className="mr-1">1</span>MARKET SCANNER
					</button>
					<button
						onClick={() => setActiveTab('orders')}
						className={`px-3 py-1 text-xs font-bold border ${activeTab === 'orders'
							? 'bg-orange-500 text-black border-orange-500'
							: 'bg-black text-orange-400 border-orange-600 hover:bg-orange-900'
							}`}
					>
						<span className="mr-1">2</span>ORDER BOOK
					</button>
				</div>
			</div>

			{activeTab === 'market' && (
				<div className="p-2">
					<div className="bg-gray-900 border border-orange-600 p-3 mb-2">
						<div className="grid grid-cols-4 gap-2 text-xs mb-2">
							<div>
								<div className="text-orange-300 mb-1">SEARCH</div>
								<input
									type="text"
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none uppercase"
									placeholder="PRODUCT ID"
								/>
							</div>

							<div>
								<div className="text-orange-300 mb-1">RESULTS</div>
								<div className="bg-gray-800 border border-gray-600 px-2 py-1 text-green-400 h-7 flex items-center">
									{sortedData.length} ITEMS
								</div>
							</div>

							<div>
								<div className="text-orange-300 mb-1">FILTERS</div>
								<button
									onClick={() => setShowFilterPanel(!showFilterPanel)}
									className={`w-full px-2 py-1 font-bold text-xs border ${showFilterPanel
										? 'bg-orange-500 text-black border-orange-500'
										: 'bg-black text-orange-400 border-orange-600 hover:bg-orange-900'
										}`}
								>
									{filters.length > 0 ? `ACTIVE (${filters.length})` : 'CONFIGURE'} ▼
								</button>
							</div>

							<div>
								<div className="text-orange-300 mb-1">STATUS</div>
								<div className="flex space-x-1">
									<div className={`flex-1 px-2 py-1 font-bold text-xs border text-center ${refreshing
										? 'bg-green-700 text-white border-green-700'
										: 'bg-gray-800 text-green-400 border-gray-600'
										}`}>
										{refreshing ? 'SYNCING' : 'CONNECTED'}
									</div>
								</div>
							</div>
						</div>

						<div className="text-orange-300 text-xs mb-1">COLUMNS</div>
						<div className="flex space-x-2 text-xs">
							{COLUMN_DEFINITIONS.map((col) => (
								<label key={col.key} className="flex items-center space-x-1 cursor-pointer">
									<input
										type="checkbox"
										checked={columnVisibility[col.key]}
										onChange={() => setColumnVisibility(prev => ({
											...prev,
											[col.key]: !prev[col.key as ColumnKey]
										}))}
										className="accent-orange-500"
									/>
									<span className={columnVisibility[col.key] ? 'text-orange-400' : 'text-gray-600'}>
										{col.label}
									</span>
								</label>
							))}
						</div>
					</div>

					<FilterPanel
						showFilterPanel={showFilterPanel}
						addFilter={addFilter}
						filters={filters}
						clearAllFilters={clearAllFilters}
						updateFilter={updateFilter}
						operatorLabels={{
							gt: '>',
							lt: '<',
							gte: '≥',
							lte: '≤',
							eq: '='
						}}
						removeFilter={removeFilter}
					/>

					<div className="bg-black border border-orange-600">
						<div className="bg-orange-500 text-black px-2 py-1 text-xs font-bold">
							BAZAAR MARKET DATA - {sortedData.length} ITEMS
						</div>
						<div className="overflow-x-auto">
							<table className="w-full text-xs">
								<TableHead
									columnVisibility={columnVisibility}
									handleSort={handleSort}
									sortKey={sortKey}
									sortAsc={sortAsc}
								/>
								<TableBody
									sortedData={paginatedData}
									npc={npc}
									columnVisibility={columnVisibility}
									formatCurrency={formatCurrency}
									setNewOrder={setNewOrder}
									setActiveTab={setActiveTab}
									orderbook={orderBook}
								/>
							</table>
						</div>
						<PaginationControls
							currentPage={currentPage}
							setCurrentPage={setCurrentPage}
							itemsPerPage={itemsPerPage}
							setItemsPerPage={setItemsPerPage}
							totalItems={sortedData.length}
							startIndex={startIndex}
							endIndex={endIndex}
							totalPages={totalPages}
						/>
					</div>

					<div className="bg-gray-900 border border-orange-600 px-2 py-1 text-xs mt-2">
						<div className="flex justify-between text-orange-300">
							<span>SHOWING {sortedData.length} OF {rawData.length} ITEMS</span>
							<span>LAST UPDATE: {currentTime.toLocaleTimeString()}</span>
						</div>
					</div>
				</div>
			)}

			{activeTab === 'orders' && (
				<div className="p-2">
					<div className="bg-gray-900 border border-orange-600 p-3 mb-2">
						<div className="bg-orange-500 text-black px-2 py-1 text-xs font-bold mb-2">
							ORDER ENTRY SYSTEM
						</div>
						<div className="grid grid-cols-6 gap-2 text-xs">
							<div>
								<div className="text-orange-300 mb-1">ID</div>
								<input
									type="text"
									value={newOrder.item}
									onChange={(e) => setNewOrder(prev => ({ ...prev, ticker: e.target.value.toUpperCase() }))}
									className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none uppercase"
									placeholder="SYMBOL"
								/>
							</div>

							<div>
								<div className="text-orange-300 mb-1">SIDE</div>
								<select
									value={newOrder.type}
									onChange={(e) => setNewOrder(prev => ({ ...prev, type: e.target.value as 'BUY @ MARKET' | 'SELL @ MARKET' | 'SELL @ NPC' }))}
									className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none"
								>
									<option value="BUY">BUY @ MARKET</option>
									<option value="SELL">SELL @ MARKET</option>
									<option value="SELL_NPC">SELL @ NPC</option>
								</select>
							</div>

							<div>
								<div className="text-orange-300 mb-1">PRICE</div>
								<input
									type="number"
									value={newOrder.price}
									onChange={(e) => setNewOrder(prev => ({ ...prev, price: parseFloat(e.target.value) }))}
									className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none"
									placeholder="0.00"
								/>
							</div>

							<div>
								<div className="text-orange-300 mb-1">QUANTITY</div>
								<input
									type="number"
									value={newOrder.amount}
									onChange={(e) => setNewOrder(prev => ({ ...prev, amount: parseFloat(e.target.value) }))}
									className="w-full bg-black border border-orange-600 px-2 py-1 text-orange-400 focus:border-yellow-400 focus:outline-none"
									placeholder="0"
								/>
							</div>

							<div>
								<div className="text-orange-300 mb-1">NOTIONAL</div>
								<div className="bg-gray-800 border border-gray-600 px-2 py-1 text-green-400 h-7 flex items-center">
									{formatCurrency(newOrder.total, false)}
								</div>
							</div>

							<div>
								<div className="text-orange-300 mb-1">ACTION</div>
								<button
									onClick={addOrder}
									className={`w-full px-2 py-1 font-bold text-xs ${newOrder.type === 'BUY @ MARKET'
										? 'bg-green-700 hover:bg-green-800 text-white'
										: 'bg-red-700 hover:bg-red-800 text-white'
										}`}
								>
									SEND {newOrder.type}
								</button>
							</div>
						</div>
					</div>

					{/* Order Blotter */}
					{Blotter(orderBook, formatCurrency, setOrderBook)}

					{/* Order Summary */}
					{orderBookSummary(orderBook, currentTime)}
				</div>
			)}
		</div>
	)
}

export default BloombergArbitrageTerminal


