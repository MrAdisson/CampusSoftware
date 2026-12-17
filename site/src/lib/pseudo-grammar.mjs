/**
 * Coloration du pseudo-code des fiches (blocs ```pseudo) : mots-clés en français,
 * types après « classe » / « interface », appels, chaînes, nombres, flèches, commentaires.
 * Volontairement court : le pseudo-code doit rester lisible, pas devenir un langage.
 */
const KEYWORDS = [
	'pour chaque', 'tant que', 'jusqu’à', "jusqu'à", 'hérite de', 'implémente', 'est un', 'est une',
	'si', 'sinon', 'alors', 'répéter', 'renvoyer', 'retourner', 'essayer', 'sur erreur',
	'fonction', 'classe', 'interface', 'contrat', 'abstrait', 'module', 'privé', 'public',
	'vrai', 'faux', 'rien', 'nouveau',
	// Les mêmes, pour les fiches en anglais.
	'for each', 'while', 'until', 'repeat', 'if', 'else', 'then', 'return', 'try', 'on error', 'implements', 'extends',
	'function', 'class', 'contract', 'abstract', 'private', 'true', 'false', 'nothing', 'new',
];
// Pas de « de », « et », « ou », « non », « dans » : ce sont aussi les mots de liaison de toute
// phrase française, et les colorer au milieu d'une explication ajoute du bruit, pas de la structure.
const words = (list) => list.map((w) => w.replace(/[’']/g, "['’]").replace(/ /g, '\\s+')).join('|');

export default {
	name: 'pseudo',
	scopeName: 'source.pseudo',
	patterns: [
		{ name: 'comment.line.double-slash.pseudo', match: '//.*$' },
		{ name: 'string.quoted.pseudo', match: '"[^"\\n]*"|«[^»\\n]*»' },
		{
			// « classe Panier », « interface Canal » : le nom qui suit est un type.
			match: '(?<![\\p{L}\\p{N}_])(classe|class|interface|contrat|contract|module)\\s+([\\p{L}\\p{N}_]+)',
			captures: { 1: { name: 'keyword.control.pseudo' }, 2: { name: 'entity.name.type.pseudo' } },
		},
		{ name: 'keyword.control.pseudo', match: `(?<![\\p{L}\\p{N}_])(${words(KEYWORDS)})(?![\\p{L}\\p{N}_])` },
		{ name: 'entity.name.function.pseudo', match: '[\\p{L}_][\\p{L}\\p{N}_]*(?=\\()' },
		// Un nombre (« 60 000 », « 1,5 »), suivi au besoin d'une unité isolée : « 2 s » oui, « 2 services » non.
		{
			name: 'constant.numeric.pseudo',
			match: '(?<![\\p{L}\\p{N}_])\\d+(?:[\\u0020\\u00a0\\u202f]\\d{3})*(?:[.,]\\d+)?(?:\\s?(?:%|€|ms|s)(?![\\p{L}\\p{N}_]))?',
		},
		{ name: 'keyword.operator.pseudo', match: '←|→|⇒|≥|≤|≠|×|÷|=' },
	],
};
