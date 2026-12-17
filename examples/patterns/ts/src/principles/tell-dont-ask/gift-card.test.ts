import { describe, expect, it } from 'vitest';
import { balanceLabel, GiftCard, payAtDesk, payOnline } from './gift-card';

describe('Tell, Don’t Ask : carte cadeau', () => {
	it('avant : la règle recopiée diverge, le guichet accepte une carte expirée', () => {
		const expired = { balanceCents: 5000, expiresOn: '2026-06-30' };
		expect(payOnline(expired, 4500, '2026-07-01')).toBe(0);
		expect(payAtDesk(expired, 4500)).toBe(4500);
	});

	it('après : la carte expirée ne couvre rien, quel que soit l’appelant', () => {
		const card = new GiftCard(5000, '2026-06-30');
		expect(card.redeem(4500, '2026-07-01')).toBe(0);
		expect(card.balanceCents).toBe(5000);
	});

	it('la carte est valable jusqu’au jour d’expiration inclus', () => {
		expect(new GiftCard(5000, '2026-06-30').redeem(4500, '2026-06-30')).toBe(4500);
	});

	it('couvre au plus le solde, et le solde baisse d’autant', () => {
		const card = new GiftCard(5000, '2026-12-31');
		expect(card.redeem(4500, '2026-07-01')).toBe(4500);
		expect(card.redeem(4500, '2026-07-01')).toBe(500);
		expect(card.balanceCents).toBe(0);
	});

	it('afficher le solde ne change rien', () => {
		const card = new GiftCard(5000, '2026-12-31');
		expect(balanceLabel(card)).toBe('Solde : 50.00 €');
		expect(card.balanceCents).toBe(5000);
	});
});
