/** L'analyse syntaxique : du texte vers l'arbre. Elle ne fait pas partie du pattern. */
import type { Rule } from './promo-rules';

// #region parser
const MAX_LENGTH = 500; // borne aussi la profondeur de l'arbre
const TOKEN = /\s*(>=|=|\(|\)|"[^"]*"|\d+|\p{L}+)/uy;

/**
 * règle       = et { "ou" et }
 * et          = facteur { "et" facteur }        « et » est prioritaire sur « ou »
 * facteur     = "non" facteur | "(" règle ")" | comparaison
 * comparaison = ("quantité" | "total") ">=" nombre | "catégorie" "=" texte
 */
export function parseRule(text: string): Rule {
	const tokens = tokenize(text);
	let position = 0;

	const next = () => tokens[position++] ?? 'fin de la règle';
	const accept = (token: string) => {
		if (tokens[position] !== token) return false;
		position++;
		return true;
	};
	const expect = (token: string) => {
		const found = next();
		if (found !== token) throw new SyntaxError(`« ${token} » attendu, trouvé : ${found}`);
	};

	function parseOr(): Rule {
		let left = parseAnd();
		while (accept('ou')) left = { kind: 'or', left, right: parseAnd() };
		return left;
	}
	function parseAnd(): Rule {
		let left = parseFactor();
		while (accept('et')) left = { kind: 'and', left, right: parseFactor() };
		return left;
	}
	function parseFactor(): Rule {
		if (accept('non')) return { kind: 'not', rule: parseFactor() };
		if (accept('(')) {
			const rule = parseOr();
			expect(')');
			return rule;
		}
		return parseComparison();
	}
	function parseComparison(): Rule {
		const name = next();
		// Liste fermée : un champ absent d'ici n'est pas lisible par une règle.
		if (name === 'quantité' || name === 'total') {
			expect('>=');
			const field = name === 'quantité' ? 'quantity' : 'totalCents';
			return { kind: 'atLeast', field, min: parseNumber(next()) };
		}
		if (name === 'catégorie') {
			expect('=');
			return { kind: 'categoryIs', category: parseText(next()) };
		}
		throw new SyntaxError(`Champ inconnu : ${name}`);
	}

	const rule = parseOr();
	if (position < tokens.length) throw new SyntaxError(`Texte en trop : ${next()}`);
	return rule;
}
// #endregion parser

function tokenize(text: string): string[] {
	if (text.length > MAX_LENGTH) throw new SyntaxError(`Règle trop longue (${MAX_LENGTH} max)`);
	const source = text.trimEnd();
	const tokens: string[] = [];
	TOKEN.lastIndex = 0;
	while (TOKEN.lastIndex < source.length) {
		const start = TOKEN.lastIndex;
		const token = TOKEN.exec(source)?.[1];
		if (!token) throw new SyntaxError(`Caractère inattendu : ${source.slice(start).trim()[0]}`);
		tokens.push(token);
	}
	return tokens;
}

function parseNumber(token: string): number {
	if (!/^\d+$/.test(token)) throw new SyntaxError(`Nombre attendu, trouvé : ${token}`);
	return Number(token);
}

function parseText(token: string): string {
	if (!token.startsWith('"')) throw new SyntaxError(`Texte entre guillemets attendu, trouvé : ${token}`);
	return token.slice(1, -1);
}
