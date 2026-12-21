/**
 * Espaces insécables du français : un « ? » ou un « : » ne doit jamais passer seul à la ligne.
 * Fait au rendu, pour que les fiches s'écrivent avec des espaces ordinaires. Une page anglaise
 * n'a pas d'espace devant ces signes : la règle n'y change rien. Même chose pour « 32 000 ».
 */
const NBSP = '\u00a0';
const SKIP = new Set(['code', 'pre', 'script', 'style', 'svg']);

export const frenchSpaces = (/** @type {string} */ text) =>
	text.replace(/ (?=[?!:;»](?![\p{L}\p{N}=:]))/gu, NBSP).replace(/« /g, `«${NBSP}`).replace(/(?<=\d) (?=\d{3}(?!\d))/g, NBSP);

/** Plugin rehype. À placer après rehypeHeadingIds : les ancres se calculent sur le texte d'origine. */
export default function rehypeFrenchSpacing() {
	const visit = (/** @type {any} */ node) => {
		if (node.type === 'text') node.value = frenchSpaces(node.value);
		else if (!SKIP.has(node.tagName ?? node.name)) node.children?.forEach(visit);
	};
	return visit;
}
