import { OrderBookEntry } from "@/utils/orderBookConfig";


export default function Summary(orderBook: OrderBookEntry[], currentTime: Date) {
	return <div className="bg-gray-900 border-t border-orange-600 px-2 py-1 text-xs mt-2">
		<div className="flex justify-between text-orange-300">
			<span>TOTAL ORDERS: {orderBook.length}</span>
			<span>WORKING: {orderBook.filter(o => o.status === 'WORKING').length}</span>
			<span>SYSTEM TIME: {currentTime.toLocaleTimeString()}</span>
		</div>
	</div>;
}