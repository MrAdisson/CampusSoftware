import { describe, expect, it } from 'vitest';
import {
	BulkRegister,
	CountedBulk,
	CountedSimple,
	CountingByInheritance,
	CountingRegister,
	earlyBird,
	priceOf,
	serviceFee,
	SimpleRegister,
	student,
} from './register';

const batch = ['A1', 'A2', 'A3'];

describe('Composition plutôt qu’héritage : registre des scans', () => {
	it('par héritage, trois billets ajoutés en lot comptent pour six scans', () => {
		const register = new CountingByInheritance();
		register.addAll(batch);
		expect(register.size).toBe(3);
		expect(register.scans).toBe(6);
	});

	it.each([new SimpleRegister(), new BulkRegister()])('par composition, le compte est juste quel que soit le registre', (inner) => {
		const register = new CountingRegister(inner);
		register.addAll(batch);
		register.add('A1'); // déjà scanné : un scan de plus, pas une entrée de plus
		expect(register.scans).toBe(4);
		expect(register.size).toBe(3);
	});

	it('le même mixin compte juste ou ne compte rien, selon la classe de base', () => {
		const simple = new CountedSimple();
		const bulk = new CountedBulk();
		simple.addAll(batch);
		bulk.addAll(batch);
		expect([simple.scans, bulk.scans]).toEqual([3, 0]);
		expect([simple.size, bulk.size]).toEqual([3, 3]);
	});
});

describe('Composition plutôt qu’héritage : règles de prix', () => {
	it('combine les règles sans classe par combinaison', () => {
		expect(priceOf(4000, [])).toBe(4000);
		expect(priceOf(4000, [student, serviceFee])).toBe(3350);
	});

	it('l’ordre des règles compte', () => {
		expect(priceOf(4000, [student, earlyBird])).toBe(2700);
		expect(priceOf(4000, [earlyBird, student])).toBe(2800);
	});
});
