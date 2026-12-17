import { describe, expect, it } from 'vitest';
import { audited, groupPriceCents, parseRequest, quote, quoteBefore } from './quote';

describe('Séparation des préoccupations : devis de groupe', () => {
	it.each(['rock-25 2', 'rock-25 12', 'rock-25', 'rock-25 0'])('même résultat et même journal : « %s »', (input) => {
		const before: string[] = [];
		const after: string[] = [];
		expect(audited(after, quote)(input)).toBe(quoteBefore(input, before));
		expect(after).toEqual(before);
	});

	it('calcule un devis complet', () => {
		expect(quote('rock-25 12')).toBe('12 billets rock-25 : 486.00 €');
		expect(quote('rock-25')).toBe('demande illisible');
	});

	it('la règle de prix se teste seule', () => {
		expect(groupPriceCents(9)).toBe(40_500);
		expect(groupPriceCents(10)).toBe(40_500); // la remise démarre à 10
	});

	it('la lecture se teste seule', () => {
		expect(parseRequest('rock-25 12')).toEqual({ eventId: 'rock-25', quantity: 12 });
		expect(parseRequest('rock-25 douze')).toBeNull();
	});
});
