import { describe, expect, it } from 'vitest';
import { LegacyPayAdapter, LegacyPayClient, payOrder, type PaymentGateway } from './payment';

describe('Adapter : SDK de paiement', () => {
	const gateway = new LegacyPayAdapter(new LegacyPayClient());

	it('traduit les centimes et les codes du SDK', () => {
		expect(gateway.charge('o-42', 9000)).toEqual({ status: 'paid', reference: 'TX-o-42' });
		expect(gateway.charge('o-43', 150000)).toEqual({ status: 'declined', reason: 'plafond dépassé' });
	});

	it('le code métier ne voit que l’interface cible', () => {
		expect(payOrder(gateway, 'o-42', 9000)).toBe('Commande o-42 payée (TX-o-42)');
		const fake: PaymentGateway = { charge: () => ({ status: 'declined', reason: 'test' }) };
		expect(payOrder(fake, 'o-1', 100)).toBe('Refusé : test');
	});
});
