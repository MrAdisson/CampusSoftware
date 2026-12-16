/**
 * Liens internes écrits dans les fiches (`[texte](/system/...)`) : on y ajoute le chemin
 * de base du site, pour qu'ils marchent aussi sous /CampusSoftware/ sur GitHub Pages.
 */
export default function rehypeBase({ base = '/' } = {}) {
	const prefix = base.replace(/\/$/, '');
	const visit = (node) => {
		if (node.type === 'element' && node.tagName === 'a') {
			const href = node.properties?.href;
			if (prefix && typeof href === 'string' && href.startsWith('/') && !href.startsWith('//') && !href.startsWith(`${prefix}/`))
				node.properties.href = prefix + href;
		}
		node.children?.forEach(visit);
	};
	return (tree) => visit(tree);
}
