import { describe, expect, it } from 'vitest';
import { parseRule } from './parser';
import { bestPercent, describeRule, goldGroup, interpret, type Order, type Rule } from './promo-rules';

const goldOrder: Order = { quantity: 12, totalCents: 96000, category: 'or' };
const silverOrder: Order = { quantity: 12, totalCents: 60000, category: 'argent' };
const bigOrder: Order = { quantity: 4, totalCents: 120000, category: 'argent' };

describe('Interpreter : règles de promotion', () => {
	it('évalue l’arbre sur une commande', () => {
		expect(interpret(goldGroup, goldOrder)).toBe(true);
		expect(interpret(goldGroup, silverOrder)).toBe(false);
		expect(interpret(goldGroup, { ...goldOrder, quantity: 4 })).toBe(false);
	});

	it('une règle composée s’utilise comme une règle simple', () => {
		const goldOrBig: Rule = {
			kind: 'or',
			left: goldGroup,
			right: { kind: 'atLeast', field: 'totalCents', min: 100000 },
		};
		expect(interpret(goldOrBig, goldOrder)).toBe(true);
		expect(interpret(goldOrBig, bigOrder)).toBe(true);
		expect(interpret(goldOrBig, silverOrder)).toBe(false);
		expect(interpret({ kind: 'not', rule: goldOrBig }, silverOrder)).toBe(true);
	});

	it('choisit la meilleure promotion applicable', () => {
		const promos = [
			{ percent: 15, rule: goldGroup },
			{ percent: 10, rule: { kind: 'atLeast', field: 'quantity', min: 10 } as Rule },
		];
		expect(bestPercent(promos, goldOrder)).toBe(15);
		expect(bestPercent(promos, silverOrder)).toBe(10);
		expect(bestPercent(promos, bigOrder)).toBe(0);
	});

	it('une règle est une donnée : elle survit à un aller-retour en JSON', () => {
		const stored = JSON.stringify(goldGroup);
		expect(interpret(JSON.parse(stored) as Rule, goldOrder)).toBe(true);
	});

	it('une autre opération sur le même arbre', () => {
		expect(describeRule(goldGroup)).toBe('(quantité >= 10 et catégorie = "or")');
	});
});

describe('Analyse syntaxique (hors du pattern)', () => {
	it('construit le même arbre qu’à la main', () => {
		expect(parseRule('quantité >= 10 et catégorie = "or"')).toEqual(goldGroup);
		expect(parseRule(describeRule(goldGroup))).toEqual(goldGroup);
	});

	it('« et » est prioritaire sur « ou », sauf avec des parenthèses', () => {
		const a = 'quantité >= 1';
		const b = 'total >= 2';
		const c = 'catégorie = "or"';
		expect(describeRule(parseRule(`${a} ou ${b} et ${c}`))).toBe(`(${a} ou (${b} et ${c}))`);
		expect(describeRule(parseRule(`(${a} ou ${b}) et ${c}`))).toBe(`((${a} ou ${b}) et ${c})`);
		expect(describeRule(parseRule(`non ${a} et ${c}`))).toBe(`(non ${a} et ${c})`);
	});

	it.each([
		['constructor = "or"', 'Champ inconnu : constructor'],
		['quantité >=', 'Nombre attendu, trouvé : fin de la règle'],
		['quantité >= 10 catégorie', 'Texte en trop : catégorie'],
		['(quantité >= 10', '« ) » attendu'],
		['quantité >= 10; process.exit()', 'Caractère inattendu : ;'],
		['('.repeat(600), 'Règle trop longue'],
	])('refuse « %s »', (text, message) => {
		expect(() => parseRule(text)).toThrow(message);
	});
});
