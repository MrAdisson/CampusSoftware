/** Les fiches écrites, en données : lues par la recherche de l'accueil, réutilisables ailleurs. */
import type { APIRoute } from 'astro';
import { getConcepts } from '../lib/catalog';
import { plain } from '../lib/inline';

export const GET: APIRoute = async () => {
	const concepts = await getConcepts();
	const title = (id: string) => concepts.find((c) => c.id === id)?.title ?? id;
	return Response.json(
		concepts
			.filter((c) => c.entry)
			.map((c) => ({
				id: c.id,
				title: c.title,
				aka: [c.fr, ...c.entry!.data.aka].filter(Boolean),
				level: c.level.label,
				href: c.href,
				tldr: plain(c.entry!.data.tldr ?? '', title),
				signals: c.entry!.data.signals.map((s) => plain(s, title)),
			})),
	);
};
