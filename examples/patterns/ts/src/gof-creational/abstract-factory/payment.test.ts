import { describe, expect, it } from 'vitest';
import { cardProvider, Checkout, fakeProvider, transferProvider } from './payment';

const payload = '{"order":"o-42","status":"paid"}';

describe('Abstract Factory : prestataires de paiement', () => {
	it('le client fonctionne avec toute famille, sans la connaître', () => {
		expect(new Checkout(cardProvider).start('o-42', 9000)).toBe('https://pay.card.example/o-42?amount=9000');
		expect(new Checkout(transferProvider).start('o-42', 9000)).toBe('https://bank.example/transfer?ref=o-42&eur=90');
	});

	it('les produits d’une même famille vont ensemble', () => {
		const signedByCard = `card-v1:${payload.length}`;
		expect(new Checkout(cardProvider).onWebhook(payload, signedByCard)).toBe('accepted');
		// Le bug que le pattern évite : vérifier une signature « carte » avec l'outil « virement ».
		expect(new Checkout(transferProvider).onWebhook(payload, signedByCard)).toBe('rejected');
	});

	it('une famille de test remplace tout d’un coup', () => {
		const checkout = new Checkout(fakeProvider);
		expect(checkout.start('o-1', 100)).toBe('/fake-payment/o-1');
		expect(checkout.onWebhook('nimporte', 'quoi')).toBe('accepted');
	});
});
