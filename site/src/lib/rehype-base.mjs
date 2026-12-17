/**
 * Liens internes écrits dans les fiches (`[texte](/system/...)`) : on y ajoute le chemin
 * de base du site (/CampusSoftware/ sur GitHub Pages) et, dans une page anglaise, /en.
 */
import { localeOfFile } from './acronyms.mjs';

export default function rehypeBase({ base = '/' } = {}) {
	const prefix = base.replace(/\/$/, '');
	const visit = (node, lang) => {
		if (node.type === 'element' && node.tagName === 'a') {
			const href = node.properties?.href;
			if (typeof href === 'string' && href.startsWith('/') && !href.startsWith('//') && !href.startsWith(`${prefix}/`))
				node.properties.href = prefix + lang + href;
		}
		node.children?.forEach((child) => visit(child, lang));
	};
	return (tree, file) => visit(tree, localeOfFile(file) === 'en' ? '/en' : '');
}
