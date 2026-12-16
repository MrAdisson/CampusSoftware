export type OrderStatus = 'pending-payment' | 'paid' | 'cancelled';

export interface Order {
	readonly id: string;
	readonly eventId: string;
	readonly quantity: number;
	readonly total: number; // centimes
	readonly status: OrderStatus;
	readonly createdAt: Date;
}
