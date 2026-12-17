/**
 * Sigles : explique au survol (<abbr title>) la première apparition d'un sigle connu.
 * La liste est dans src/data/acronyms.yaml. Le code, les liens et les titres sont laissés tels quels.
 */
const SKIP = new Set(['Ref', 'a', 'abbr', 'code', 'pre', 'script', 'style', 'svg', 'h1', 'h2', 'h3', 'h4']);

/** La langue d'un fichier de contenu : src/content/docs/en/… est en anglais. */
export const localeOfFile = (file) => (/[\\/]content[\\/]docs[\\/]en[\\/]/.test(file?.path ?? file?.history?.[0] ?? '') ? 'en' : 'fr');

/** Reconnaît un sigle en mot entier : « API » mais pas « FastAPI » ni « API-first ». */
export const acronymPattern = (acronyms) =>
	new RegExp(`(?<![\\p{L}\\p{N}_-])(${Object.keys(acronyms).join('|')})(?![\\p{L}\\p{N}_-])`, 'gu');

/** Plugin rehype, pour le corps des pages. `byLocale` : { fr: {...}, en: {...} }. */
export default function rehypeAcronyms({ byLocale }) {
	const patterns = Object.fromEntries(Object.entries(byLocale).map(([l, a]) => [l, acronymPattern(a)]));
	return (tree, file) => {
		const locale = localeOfFile(file);
		const acronyms = byLocale[locale];
		const pattern = patterns[locale];
		const seen = new Set();
		const visit = (node) => {
			if (!node.children || SKIP.has(node.tagName ?? node.name)) return;
			node.children = node.children.flatMap((child) => {
				if (child.type !== 'text') {
					visit(child);
					return [child];
				}
				// split avec un groupe capturant : un élément sur deux est un sigle.
				return child.value.split(pattern).flatMap((part, i) => {
					if (i % 2 === 0) return part ? [{ type: 'text', value: part }] : [];
					const text = { type: 'text', value: part };
					if (seen.has(part)) return [text];
					seen.add(part);
					return [{ type: 'element', tagName: 'abbr', properties: { title: acronyms[part] }, children: [text] }];
				});
			});
		};
		visit(tree);
	};
}
