import { describe, expect, it } from 'vitest';
import { buildGateway, FlakyGateway, Logging, Retrying, TransientError } from './payment';

describe('Decorator : passerelle de paiement', () => {
	it('réessaie de façon transparente pour l’appelant', () => {
		const log: string[] = [];
		const gateway = buildGateway(new FlakyGateway(2), log);
		expect(gateway.charge('o-42', 9000)).toBe('TX-o-42');
		expect(log).toEqual(['→ o-42 9000', '← TX-o-42']);
	});

	it('l’ordre d’empilement change le comportement', () => {
		const log: string[] = [];
		const gateway = new Retrying(new Logging(new FlakyGateway(2), log), 3);
		gateway.charge('o-42', 9000);
		expect(log).toEqual(['→ o-42 9000', '✗ timeout', '→ o-42 9000', '✗ timeout', '→ o-42 9000', '← TX-o-42']);
	});

	it('abandonne après le nombre de tentatives prévu', () => {
		const gateway = new Retrying(new FlakyGateway(5), 3);
		expect(() => gateway.charge('o-1', 100)).toThrow(TransientError);
	});
});
