/**
 * Les fiches écrites, en données, une version par langue : lues par la recherche de l'accueil,
 * réutilisables ailleurs. `translated: false` : la page existe, mais encore en français seulement.
 */
import type { APIRoute } from 'astro';
import { getConcepts } from './catalog';
import { plain } from './inline';
import { type Locale, ui } from './ui';

export const conceptsJson = (locale: Locale): APIRoute => async () => {
	const concepts = await getConcepts(locale);
	const title = (id: string) => concepts.find((c) => c.id === id)?.title ?? id;
	return Response.json(
		concepts
			.filter((c) => c.entry)
			.map((c) => ({
				id: c.id,
				title: c.title,
				aka: c.translated ? [c.fr, ...c.entry!.data.aka].filter(Boolean) : [],
				level: c.level.label,
				href: c.href,
				translated: c.translated,
				tldr: c.translated ? plain(c.entry!.data.tldr ?? '', title) : ui[locale].otherLanguage,
				signals: c.translated ? c.entry!.data.signals.map((s) => plain(s, title)) : [],
			})),
	);
};
