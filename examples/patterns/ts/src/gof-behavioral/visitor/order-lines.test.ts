import { describe, expect, it } from 'vitest';
import {
	account,
	Donation,
	Fee,
	type Line,
	Merch,
	type OrderLine,
	ReceiptVisitor,
	TaxVisitor,
	Ticket,
	tax,
	unreachable,
	visitAll,
} from './order-lines';

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe('Visitor : opérations sur les lignes d’une commande', () => {
	const order: OrderLine[] = [
		new Ticket('rock-25', 8000),
		new Merch('T-shirt', 2500),
		new Donation(500),
		new Fee(150),
	];
	const lines: Line[] = [
		{ kind: 'ticket', event: 'rock-25', amount: 8000 },
		{ kind: 'merch', product: 'T-shirt', amount: 2500 },
		{ kind: 'donation', amount: 500 },
		{ kind: 'fee', amount: 150 },
	];

	it('chaque ligne est traitée selon son type', () => {
		expect(visitAll(order, new TaxVisitor())).toEqual([320, 200, 0, 18]);
	});

	it('une autre opération passe par le même accept', () => {
		expect(visitAll(order, new ReceiptVisitor())).toEqual([
			'Billet rock-25',
			'Boutique : T-shirt',
			'Don, merci !',
			'Frais de service',
		]);
	});

	it('la forme moderne donne le même résultat', () => {
		expect(lines.map(tax)).toEqual([320, 200, 0, 18]);
		expect(sum(lines.map(tax))).toBe(538);
		expect(lines.map(account)).toEqual(['billetterie', 'boutique', 'dons', 'services']);
	});

	it('un type oublié est refusé par le compilateur, et lève une erreur à l’exécution', () => {
		type LineWithParking = Line | { kind: 'parking'; amount: number };
		const label = (line: LineWithParking): string => {
			switch (line.kind) {
				case 'ticket':
				case 'merch':
				case 'donation':
				case 'fee':
					return 'connu';
				default:
					// @ts-expect-error : « parking » n'est pas traité. Vérifié par `pnpm typecheck`.
					return unreachable(line);
			}
		};
		expect(label({ kind: 'fee', amount: 1 })).toBe('connu');
		expect(() => label({ kind: 'parking', amount: 900 })).toThrow('Type de ligne inconnu');
	});
});
