/**
 * Ségrégation des interfaces · Billetterie : le guichet vend et rembourse, le portique
 * à l'entrée ne fait que contrôler. Le même objet sert les deux.
 */

// #region before
/** Une seule interface, calquée sur tout ce que sait faire le guichet. */
export interface TicketOffice {
	sell(event: string): string;
	refund(code: string): void;
	scan(code: string): boolean;
}

/** Le portique ne contrôle que des billets, mais il dépend aussi de la vente. */
export function openGateBefore(office: TicketOffice, code: string): string {
	return office.scan(code) ? 'ouvert' : 'fermé';
}
// #endregion before

// #region clients
/** Ce dont le portique a besoin, écrit à côté du portique. */
export interface TicketScanner {
	scan(code: string): boolean;
}

export function openGate(scanner: TicketScanner, code: string): string {
	return scanner.scan(code) ? 'ouvert' : 'fermé';
}

/** Un échange rembourse puis revend : ce client a besoin des deux méthodes. */
export interface TicketDesk {
	sell(event: string): string;
	refund(code: string): void;
}

export function exchange(desk: TicketDesk, code: string, newEvent: string): string {
	desk.refund(code);
	return desk.sell(newEvent);
}
// #endregion clients

// #region office
/** Une seule classe sert les deux clients, et ne cite aucune des interfaces. */
export class BoxOffice {
	private readonly valid = new Set<string>();
	private sold = 0;

	sell(event: string): string {
		const code = `${event}-${++this.sold}`;
		this.valid.add(code);
		return code;
	}
	refund(code: string): void {
		if (!this.valid.delete(code)) throw new Error(`Billet non remboursable : ${code}`);
	}
	/** Un billet ne passe qu'une fois. */
	scan(code: string): boolean {
		return this.valid.delete(code);
	}
}
// #endregion office
