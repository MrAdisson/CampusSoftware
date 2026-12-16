/**
 * Transforme les blocs ```mermaid en <figure class="diagram"><pre class="mermaid">…</pre></figure>
 * avant Expressive Code (via data.hName, compris par mdast-util-to-hast, en .md comme en .mdx).
 * Le rendu SVG est fait côté client, uniquement sur les pages qui ont un schéma
 * (voir components/overrides/MarkdownContent.astro).
 */
export default function remarkMermaid() {
	return (tree) => {
		const walk = (node) => {
			if (!node.children) return;
			node.children = node.children.map((child) => {
				if (child.type === 'code' && child.lang === 'mermaid') {
					return {
						type: 'mermaidDiagram',
						data: {
							hName: 'figure',
							hProperties: { className: ['diagram'] },
							hChildren: [
								{
									type: 'element',
									tagName: 'pre',
									properties: { className: ['mermaid'] },
									children: [{ type: 'text', value: child.value }],
								},
							],
						},
					};
				}
				walk(child);
				return child;
			});
		};
		walk(tree);
	};
}
