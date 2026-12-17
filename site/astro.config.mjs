// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import { parse } from 'yaml';
import remarkMermaid from './src/lib/remark-mermaid.mjs';
import pseudo from './src/lib/pseudo-grammar.mjs';
import rehypeAcronyms from './src/lib/acronyms.mjs';
import rehypeBase from './src/lib/rehype-base.mjs';

/** GitHub Pages de projet : https://mradisson.github.io/CampusSoftware/ */
const base = '/CampusSoftware';

/**
 * La barre latérale est générée depuis le catalogue maître : même organisation
 * partout (product.md §6). Une famille n'apparaît que si elle a au moins une fiche ;
 * la carte complète (fiches prévues incluses) est sur la page de chaque niveau.
 */
const acronyms = parse(readFileSync(new URL('./src/data/acronyms.yaml', import.meta.url), 'utf8'));
const catalog = parse(readFileSync(new URL('./src/data/catalog.yaml', import.meta.url), 'utf8'));
/** Adresses d'avant le 17/12/2026, quand une partie des dossiers avait un nom français. */
const redirects = Object.fromEntries(
	Object.entries(JSON.parse(readFileSync(new URL('./src/data/redirects.json', import.meta.url), 'utf8'))).map(([from, to]) => [from, base + to]),
);
const hasFiche = (/** @type {string} */ path) =>
	existsSync(new URL(`./src/content/docs/${path}.mdx`, import.meta.url));

const levelGroups = catalog.levels.map((/** @type {any} */ level) => {
	const all = level.families.flatMap((/** @type {any} */ f) => f.items);
	const published = level.families.flatMap((/** @type {any} */ f) =>
		f.items.filter((/** @type {any} */ i) => hasFiche(`${level.id}/${f.id}/${i.id}`)),
	);
	return {
		label: `${level.num} · ${level.label}`,
		collapsed: published.length === 0,
		items: [
			{
				label: 'Carte du niveau',
				link: `/${level.id}/`,
				badge: { text: `${published.length}/${all.length}`, variant: 'default' },
			},
			...level.families
				.map((/** @type {any} */ family) => ({
					label: family.label,
					items: family.items
						.filter((/** @type {any} */ i) => hasFiche(`${level.id}/${family.id}/${i.id}`))
						.map((/** @type {any} */ i) => ({ label: i.title, slug: `${level.id}/${family.id}/${i.id}` })),
				}))
				.filter((/** @type {any} */ g) => g.items.length > 0),
		],
	};
});

export default defineConfig({
	site: 'https://mradisson.github.io',
	base,
	redirects,
	markdown: { processor: unified({ remarkPlugins: [remarkMermaid], rehypePlugins: [[rehypeBase, { base }], [rehypeAcronyms, { acronyms }]] }) },
	integrations: [
		starlight({
			title: 'Campus Software',
			description:
				'Référence de décision : architectures logicielles et design patterns, avec compromis, sources et code en TS, Java, Python et Rust.',
			defaultLocale: 'root',
			locales: { root: { label: 'Français', lang: 'fr' } },
			customCss: ['./src/styles/theme.css'],
			components: {
				PageTitle: './src/components/overrides/PageTitle.astro',
				MarkdownContent: './src/components/overrides/MarkdownContent.astro',
			},
			tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 2 },
			expressiveCode: { defaultProps: { wrap: true }, shiki: { langs: [pseudo] } },
			// Une référence se consulte dans le désordre : pas de « page précédente / suivante ».
			pagination: false,
			sidebar: [
				{ label: 'Introduction', link: '/introduction/' },
				{
					label: 'Trouver',
					items: [
						{ label: 'Par problème', link: '/problems/' },
						{ label: 'Comparer', link: '/compare/' },
						{ label: 'Explorer la carte', link: '/explore/' },
					],
				},
				...levelGroups,
				{
					label: 'Annexes',
					collapsed: true,
					items: [
						{ label: 'Bibliographie', link: '/bibliography/' },
						{ label: 'Comment lire une fiche', link: '/about/' },
					],
				},
			],
		}),
	],
});
