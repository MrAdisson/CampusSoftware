import { describe, expect, it } from 'vitest';
import { BoxOffice, type TicketOffice, exchange, openGate, openGateBefore } from './box-office';

describe('Ségrégation des interfaces', () => {
	it('avant : pour tester le portique, il faut simuler aussi la vente', () => {
		const fake: TicketOffice = {
			scan: () => true,
			sell: () => {
				throw new Error('inutile ici');
			},
			refund: () => {
				throw new Error('inutile ici');
			},
		};
		expect(openGateBefore(fake, 'rock-1')).toBe('ouvert');
	});

	it('après : une méthode suffit', () => {
		expect(openGate({ scan: () => true }, 'rock-1')).toBe('ouvert');
	});

	it('la même billetterie sert le portique et le guichet', () => {
		const office = new BoxOffice();
		const rock = office.sell('rock');
		const jazz = exchange(office, rock, 'jazz');
		expect(jazz).toBe('jazz-2');
		expect(openGate(office, rock)).toBe('fermé'); // échangé
		expect(openGate(office, jazz)).toBe('ouvert');
		expect(openGate(office, jazz)).toBe('fermé'); // déjà utilisé
	});
});
