import { describe, expect, it } from 'vitest';
import { createEvent, EventBuilder, InvalidEvent } from './event';

const date = new Date('2027-06-21T20:00:00Z');

describe('Builder : fiche événement', () => {
	it('construit pas à pas un objet complet et figé', () => {
		const event = new EventBuilder('Jazz à la Villette')
			.at('Grande Halle')
			.on(date)
			.seats(300)
			.tier('standard', 4500)
			.tier('prévente', 3600)
			.tagged('jazz', 'plein air')
			.build();
		expect(event.tiers.map((t) => t.name)).toEqual(['standard', 'prévente']);
		expect(event.minAge).toBe(0);
		expect(Object.isFrozen(event)).toBe(true);
	});

	it("refuse de construire un objet invalide", () => {
		expect(() => new EventBuilder('Sans lieu').on(date).seats(10).tier('standard', 1000).build()).toThrow(InvalidEvent);
		expect(() => new EventBuilder('Sans tarif').at('Salle').on(date).seats(10).build()).toThrow('au moins un tarif');
	});

	it('les étapes peuvent être conditionnelles', () => {
		const builder = new EventBuilder('Stand-up').at('Cave').on(date).seats(80).tier('standard', 2000);
		const lateShow = true;
		if (lateShow) builder.adultsOnly();
		expect(builder.build().minAge).toBe(18);
	});

	it("l'objet d'options suffit quand tout est connu d'un coup", () => {
		const event = createEvent({ title: 'Jazz', venue: 'Halle', startsAt: date, capacity: 300, tiers: [{ name: 'standard', price: 4500 }] });
		expect(event.tags).toEqual([]);
	});
});
