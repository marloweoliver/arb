export interface OrderBookEntry {
	id: number;
	item: string;
	type: 'BUY @ MARKET' | 'SELL @ MARKET' | 'SELL @ NPC';
	price: number;
	amount: number;
	total: number;
	status: 'WORKING' | 'FILLED' | 'PARTIAL';
	timestamp: Date;
}

export const defaultOrder = {
	item: '',
	type: 'BUY @ MARKET' as 'BUY @ MARKET' | 'SELL @ MARKET' | 'SELL @ NPC',
	price: 0,
	amount: 0,
	total: 0
}

export interface Order {
    item: string,
    type: 'BUY @ MARKET' | 'SELL @ MARKET' | 'SELL @ NPC',
    price: number,
    amount: number,
    total: number
}
