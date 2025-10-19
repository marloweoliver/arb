import { OrderBookEntry } from "@/utils/orderBookConfig";

export default function Blotter(orderBook: OrderBookEntry[], formatCurrency: (input: number | bigint, compact?: boolean) => string, setOrderBook: React.Dispatch<React.SetStateAction<OrderBookEntry[]>>) {
	return <div className="bg-black border border-orange-600">
		<div className="bg-orange-500 text-black px-2 py-1 text-xs font-bold">
			ORDER BLOTTER - {orderBook.length} ORDERS
		</div>
		<div className="overflow-x-auto">
			<table className="w-full text-xs">
				<thead className="bg-gray-800 text-orange-300">
					<tr>
						<th className="px-2 py-1 text-left border-r border-orange-600">TIME</th>
						<th className="px-2 py-1 text-left border-r border-orange-600">TICKER</th>
						<th className="px-2 py-1 text-center border-r border-orange-600">SIDE</th>
						<th className="px-2 py-1 text-right border-r border-orange-600">PRICE</th>
						<th className="px-2 py-1 text-right border-r border-orange-600">QTY</th>
						<th className="px-2 py-1 text-right border-r border-orange-600">NOTIONAL</th>
						<th className="px-2 py-1 text-center border-r border-orange-600">STATUS</th>
						<th className="px-2 py-1 text-center">ACTION</th>
					</tr>
				</thead>
				<tbody>
					{orderBook.length === 0 ? (
						<tr>
							<td colSpan={8} className="px-2 py-4 text-center text-gray-500">
								NO ORDERS - USE ORDER ENTRY SYSTEM ABOVE
							</td>
						</tr>
					) : (
						orderBook.map((order, index) => (
							<tr key={order.id} className={`hover:bg-gray-900 ${index % 2 === 0 ? 'bg-gray-950' : 'bg-black'}`}>
								<td className="px-2 py-1 border-r border-gray-700 text-gray-300">
									{order.timestamp.toLocaleTimeString()}
								</td>
								<td className="px-2 py-1 border-r border-gray-700 text-cyan-400 font-bold">
									{order.item}
								</td>
								<td className="px-2 py-1 border-r border-gray-700 text-center">
									<span className={`px-1 font-bold ${order.type === 'BUY @ MARKET' ? 'text-green-400' : 'text-red-400'}`}>
										{order.type}
									</span>
								</td>
								<td className="px-2 py-1 border-r border-gray-700 text-right text-white">
									{formatCurrency(order.price)}
								</td>
								<td className="px-2 py-1 border-r border-gray-700 text-right text-white">
									{order.amount.toLocaleString()}
								</td>
								<td className="px-2 py-1 border-r border-gray-700 text-right text-white font-bold">
									{formatCurrency(order.total, false)}
								</td>
								<td className="px-2 py-1 border-r border-gray-700 text-center">
									<span className={`px-1 font-bold text-xs ${order.status === 'FILLED' ? 'text-green-400'
										: order.status === 'WORKING' ? 'text-yellow-400'
											: order.status === 'PARTIAL' ? 'text-blue-400'
												: 'text-red-400'}`}>
										{order.status}
									</span>
								</td>
								<td className="px-2 py-1 text-center">
									{order.status === 'WORKING' && (
										<button
											onClick={() => setOrderBook(prev => prev.filter(o => o.id !== order.id))}
											className="bg-red-700 hover:bg-red-800 text-white px-2 py-0.5 font-bold text-xs"
										>
											CXEL
										</button>
									)}
								</td>
							</tr>
						))
					)}
				</tbody>
			</table>
		</div>
	</div>;
}

