import { describe, expect, it } from 'vitest';
import { commit, type History, redo, RestorePoints, RoomDraft, shallowPhoto, undo } from './room-draft';

function draftWithPrices() {
	const draft = new RoomDraft();
	draft.setPrice('orchestre', 4500);
	draft.setPrice('balcon', 2990);
	return draft;
}

describe('Memento : brouillon d’une salle', () => {
	it('revient à l’état exact de la photo', () => {
		const draft = draftWithPrices();
		const points = new RestorePoints(draft);
		points.save('avant la hausse');
		draft.raisePrices(10);
		draft.blockSeat('A1');
		expect([...draft.prices.values()]).toEqual([5000, 3300]);

		expect(points.undo()).toBe('avant la hausse');
		expect([...draft.prices.values()]).toEqual([4500, 2990]);
		expect(draft.blocked.size).toBe(0);
		expect(points.undo()).toBeUndefined();
	});

	it('la hausse arrondie ne s’inverse pas : deux prix différents donnent le même', () => {
		const draft = new RoomDraft();
		draft.setPrice('orchestre', 4500);
		draft.setPrice('loge', 4540);
		draft.raisePrices(10);
		expect([...draft.prices.values()]).toEqual([5000, 5000]);
	});

	it('l’historique ne voit pas l’état et ne peut pas modifier la photo', () => {
		const snapshot = draftWithPrices().save('v1');
		expect(Object.keys(snapshot)).toEqual(['label', 'restore']);
		expect(JSON.stringify(snapshot)).toBe('{"label":"v1"}');
		expect(() => Object.assign(snapshot, { label: 'v2' })).toThrow(TypeError);
	});

	it('la photo partage ce qui n’a pas changé', () => {
		const draft = draftWithPrices();
		const { prices, blocked } = draft;
		draft.save('v1');
		expect(draft.prices).toBe(prices); // prendre la photo ne copie rien
		draft.setPrice('balcon', 3300);
		expect(draft.prices).not.toBe(prices); // seuls les prix sont copiés
		expect(draft.blocked).toBe(blocked);
	});

	it('l’historique est borné', () => {
		const points = new RestorePoints(new RoomDraft(), 2);
		for (const label of ['a', 'b', 'c']) points.save(label);
		expect(points.labels).toEqual(['b', 'c']);
	});

	it('variante immuable : annuler, rétablir, puis repartir', () => {
		let h: History<number> = { past: [], present: 4500, future: [] };
		h = commit(h, 5000);
		h = undo(h);
		expect(h.present).toBe(4500);
		expect(redo(h).present).toBe(5000);
		h = commit(h, 4800);
		expect(h.future).toEqual([]);
		expect(undo(undo(h)).present).toBe(4500); // rien de plus à annuler
	});

	it('pièges : copie superficielle, et structuredClone sur un champ privé', () => {
		const photo = shallowPhoto();
		expect(photo.name).toBe('Grande salle');
		expect(photo.prices.get('balcon')).toBe(3300); // la photo a changé avec l'original
		expect(structuredClone(draftWithPrices())).toEqual({}); // `#state` n'est pas copié
	});
});
