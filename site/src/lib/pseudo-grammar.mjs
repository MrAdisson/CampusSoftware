/**
 * Coloration du pseudo-code des fiches (blocs ```pseudo) : mots-clés en français,
 * types après « classe » / « interface », appels, chaînes, nombres, flèches, commentaires.
 * Volontairement court : le pseudo-code doit rester lisible, pas devenir un langage.
 */
const KEYWORDS = [
	'pour chaque', 'tant que', 'jusqu’à', "jusqu'à", 'hérite de', 'implémente', 'est un', 'est une',
	'si', 'sinon', 'alors', 'répéter', 'renvoyer', 'retourner', 'essayer', 'sur erreur',
	'fonction', 'classe', 'interface', 'contrat', 'abstrait', 'module', 'privé', 'public',
	'et', 'ou', 'non', 'dans', 'de', 'vrai', 'faux', 'rien', 'nouveau',
];
const words = (list) => list.map((w) => w.replace(/[’']/g, "['’]").replace(/ /g, '\\s+')).join('|');

export default {
	name: 'pseudo',
	scopeName: 'source.pseudo',
	patterns: [
		{ name: 'comment.line.double-slash.pseudo', match: '//.*$' },
		{ name: 'string.quoted.pseudo', match: '"[^"\\n]*"|«[^»\\n]*»' },
		{
			// « classe Panier », « interface Canal » : le nom qui suit est un type.
			match: '(?<![\\p{L}\\p{N}_])(classe|interface|contrat|module)\\s+([\\p{L}\\p{N}_]+)',
			captures: { 1: { name: 'keyword.control.pseudo' }, 2: { name: 'entity.name.type.pseudo' } },
		},
		{ name: 'keyword.control.pseudo', match: `(?<![\\p{L}\\p{N}_])(${words(KEYWORDS)})(?![\\p{L}\\p{N}_])` },
		{ name: 'entity.name.function.pseudo', match: '[\\p{L}_][\\p{L}\\p{N}_]*(?=\\()' },
		{ name: 'constant.numeric.pseudo', match: '(?<![\\p{L}\\p{N}_])\\d[\\d\\s,.]*(?:\\s?(?:%|€|ms|s))?' },
		{ name: 'keyword.operator.pseudo', match: '←|→|⇒|≥|≤|≠|×|÷|=' },
	],
};
