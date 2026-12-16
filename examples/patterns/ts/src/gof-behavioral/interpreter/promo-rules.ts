/**
 * Interpreter · Billetterie : les règles de promotion sont des phrases d'un petit langage,
 * par exemple : quantité >= 10 et catégorie = "or". Chaque phrase est un arbre d'expressions,
 * et « interpréter » l'arbre sur une commande répond vrai ou faux.
 */

/** Le contexte : ce que les règles ont le droit de lire. Montants en centimes. */
export interface Order {
	quantity: number;
	totalCents: number;
	category: string;
}

// #region expressions
/** La grammaire, sous forme de types : un cas par règle de grammaire. */
export type Rule =
	// Expressions terminales : elles lisent la commande.
	| { kind: 'atLeast'; field: 'quantity' | 'totalCents'; min: number }
	| { kind: 'categoryIs'; category: string }
	// Expressions composées : elles contiennent d'autres règles.
	| { kind: 'and'; left: Rule; right: Rule }
	| { kind: 'or'; left: Rule; right: Rule }
	| { kind: 'not'; rule: Rule };

export function interpret(rule: Rule, order: Order): boolean {
	switch (rule.kind) {
		case 'atLeast':
			return order[rule.field] >= rule.min;
		case 'categoryIs':
			return order.category === rule.category;
		case 'and':
			return interpret(rule.left, order) && interpret(rule.right, order);
		case 'or':
			return interpret(rule.left, order) || interpret(rule.right, order);
		case 'not':
			return !interpret(rule.rule, order);
		default:
			return unknownRule(rule);
	}
}
// #endregion expressions

function unknownRule(rule: never): never {
	throw new Error(`Règle inconnue : ${JSON.stringify(rule)}`);
}

// #region client
export interface Promo {
	percent: number;
	rule: Rule;
}

/** quantité >= 10 et catégorie = "or" */
export const goldGroup: Rule = {
	kind: 'and',
	left: { kind: 'atLeast', field: 'quantity', min: 10 },
	right: { kind: 'categoryIs', category: 'or' },
};

/** La meilleure remise applicable. Ajouter une promotion n'ajoute pas de code. */
export function bestPercent(promos: Promo[], order: Order): number {
	const matching = promos.filter((p) => interpret(p.rule, order));
	return Math.max(0, ...matching.map((p) => p.percent));
}
// #endregion client

// #region describe
/** Une autre opération sur le même arbre : réécrire la règle en texte. */
export function describeRule(rule: Rule): string {
	switch (rule.kind) {
		case 'atLeast':
			return `${rule.field === 'quantity' ? 'quantité' : 'total'} >= ${rule.min}`;
		case 'categoryIs':
			return `catégorie = "${rule.category}"`;
		case 'and':
			return `(${describeRule(rule.left)} et ${describeRule(rule.right)})`;
		case 'or':
			return `(${describeRule(rule.left)} ou ${describeRule(rule.right)})`;
		case 'not':
			return `non ${describeRule(rule.rule)}`;
		default:
			return unknownRule(rule);
	}
}
// #endregion describe
