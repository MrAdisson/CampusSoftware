import { describe, expect, it } from 'vitest';
import { GuardedEventAdmin, LazySeatMap, LoadedSeatMap, RealEventAdmin, readOnly } from './events';

describe('Proxy', () => {
	it('protection : transmet ou refuse selon le rôle', () => {
		const real = new RealEventAdmin();
		expect(new GuardedEventAdmin(real, { name: 'Léa', role: 'organizer' }).cancel('rock-25')).toBe('rock-25 annulé');
		expect(() => new GuardedEventAdmin(real, { name: 'Tom', role: 'staff' }).cancel('jazz-26')).toThrow('accès refusé');
		expect(real.cancelled).toEqual(['rock-25']);
	});

	it('virtuel : charge au premier appel seulement', () => {
		LoadedSeatMap.loads = 0;
		const map = new LazySeatMap('zenith');
		expect(LoadedSeatMap.loads).toBe(0);
		expect(map.free('balcon')).toBe(80);
		map.free('fosse');
		expect(LoadedSeatMap.loads).toBe(1);
	});
});

describe('Proxy natif (JavaScript)', () => {
	it('intercepte les écritures', () => {
		const event = readOnly({ id: 'rock-25', price: 4500 });
		expect(event.price).toBe(4500);
		expect(() => {
			event.price = 0;
		}).toThrow('lecture seule : price');
	});
});
