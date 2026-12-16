/**
 * Visitor · Billetterie : une commande contient des lignes de plusieurs types (billet, produit,
 * don, frais). On ajoute des opérations (taxe, reçu, export) sans modifier ces types.
 * Les taux de taxe sont FICTIFS : ils ne correspondent à aucune règle fiscale.
 */

const TAX_PERCENT = { ticket: 4, merch: 8, fee: 12 } as const;

/** Montants en centimes, arrondis au centime inférieur. */
function taxOf(amount: number, percent: number): number {
	return Math.floor((amount * percent) / 100);
}

// #region elements
/** Une méthode par type de ligne. R : ce que l'opération renvoie. */
export interface LineVisitor<R> {
	visitTicket(line: Ticket): R;
	visitMerch(line: Merch): R;
	visitDonation(line: Donation): R;
	visitFee(line: Fee): R;
}

export interface OrderLine {
	accept<R>(visitor: LineVisitor<R>): R;
}

export class Ticket implements OrderLine {
	constructor(
		readonly event: string,
		readonly amount: number,
	) {}
	accept<R>(visitor: LineVisitor<R>): R {
		return visitor.visitTicket(this); // « je suis un billet »
	}
}

export class Merch implements OrderLine {
	constructor(
		readonly product: string,
		readonly amount: number,
	) {}
	accept<R>(visitor: LineVisitor<R>): R {
		return visitor.visitMerch(this);
	}
}

export class Donation implements OrderLine {
	constructor(readonly amount: number) {}
	accept<R>(visitor: LineVisitor<R>): R {
		return visitor.visitDonation(this);
	}
}

export class Fee implements OrderLine {
	constructor(readonly amount: number) {}
	accept<R>(visitor: LineVisitor<R>): R {
		return visitor.visitFee(this);
	}
}
// #endregion elements

// #region visitors
/** Une opération = un visiteur. Les classes de lignes ne changent pas. */
export class TaxVisitor implements LineVisitor<number> {
	visitTicket(line: Ticket): number {
		return taxOf(line.amount, TAX_PERCENT.ticket);
	}
	visitMerch(line: Merch): number {
		return taxOf(line.amount, TAX_PERCENT.merch);
	}
	visitDonation(): number {
		return 0; // un don n'est pas taxé (règle fictive)
	}
	visitFee(line: Fee): number {
		return taxOf(line.amount, TAX_PERCENT.fee);
	}
}

export class ReceiptVisitor implements LineVisitor<string> {
	visitTicket(line: Ticket): string {
		return `Billet ${line.event}`;
	}
	visitMerch(line: Merch): string {
		return `Boutique : ${line.product}`;
	}
	visitDonation(): string {
		return 'Don, merci !';
	}
	visitFee(): string {
		return 'Frais de service';
	}
}

/** Le parcours ne connaît ni les types de lignes, ni l'opération. */
export function visitAll<R>(lines: OrderLine[], visitor: LineVisitor<R>): R[] {
	return lines.map((line) => line.accept(visitor));
}
// #endregion visitors

// #region modern
/** Les lignes sont de simples données : pas de classe, pas de `accept`. */
export type Line =
	| { kind: 'ticket'; event: string; amount: number }
	| { kind: 'merch'; product: string; amount: number }
	| { kind: 'donation'; amount: number }
	| { kind: 'fee'; amount: number };

/** Une opération = une fonction. */
export function tax(line: Line): number {
	switch (line.kind) {
		case 'ticket':
			return taxOf(line.amount, TAX_PERCENT.ticket);
		case 'merch':
			return taxOf(line.amount, TAX_PERCENT.merch);
		case 'donation':
			return 0;
		case 'fee':
			return taxOf(line.amount, TAX_PERCENT.fee);
		default:
			return unreachable(line); // erreur de compilation si un type est oublié
	}
}

/** Une opération de plus : le compte où ranger la ligne à l'export. */
export function account(line: Line): string {
	switch (line.kind) {
		case 'ticket':
			return 'billetterie';
		case 'merch':
			return 'boutique';
		case 'donation':
			return 'dons';
		case 'fee':
			return 'services';
		default:
			return unreachable(line);
	}
}

/** N'accepte que `never` : il ne doit donc plus rester aucun cas possible. */
export function unreachable(value: never): never {
	throw new Error(`Type de ligne inconnu : ${JSON.stringify(value)}`);
}
// #endregion modern
