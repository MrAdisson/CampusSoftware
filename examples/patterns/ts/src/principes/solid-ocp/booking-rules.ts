/**
 * Ouvert/fermé · Billetterie : vérifier une réservation avant de l'accepter.
 * Les règles changent d'un événement à l'autre, et il en arrive de nouvelles.
 */

export interface Booking {
	quantity: number;
	buyerAge: number;
	member: boolean;
}

// #region before
/** Chaque nouvelle règle rouvre cette fonction, pour tous les événements. */
export function refusalsBefore(booking: Booking, event: { adultsOnly: boolean }): string[] {
	const refusals: string[] = [];
	if (booking.quantity > 6) refusals.push('6 billets au maximum');
	if (event.adultsOnly && booking.buyerAge < 18) refusals.push('Réservé aux 18 ans et plus');
	return refusals;
}
// #endregion before

// #region after
/** Le point d'extension : une règle renvoie un motif de refus, ou rien. */
export type BookingRule = (booking: Booking) => string | undefined;

export const maxTickets =
	(max: number): BookingRule =>
	(booking) =>
		booking.quantity > max ? `${max} billets au maximum` : undefined;

export const minAge =
	(age: number): BookingRule =>
	(booking) =>
		booking.buyerAge < age ? `Réservé aux ${age} ans et plus` : undefined;

/** Fermé : cette fonction ne change pas quand une règle s'ajoute. */
export function refusals(rules: BookingRule[], booking: Booking): string[] {
	return rules.map((rule) => rule(booking)).filter((reason) => reason !== undefined);
}

/** Ajoutée plus tard, sans toucher au code au-dessus. */
export const membersOnly: BookingRule = (booking) =>
	booking.member ? undefined : 'Prévente réservée aux abonnés';
// #endregion after

// #region closed
/** Trois états, fixés par le métier : ici, un switch est plus simple. */
export type TicketStatus = 'valid' | 'scanned' | 'cancelled';

export function gateMessage(status: TicketStatus): string {
	switch (status) {
		case 'valid':
			return 'Entrée autorisée';
		case 'scanned':
			return 'Billet déjà utilisé';
		case 'cancelled':
			return 'Billet annulé';
		default:
			return status satisfies never; // un état oublié ne compile pas
	}
}
// #endregion closed
