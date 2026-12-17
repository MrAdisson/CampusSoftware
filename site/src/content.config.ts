import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

/** Où l'on croise le concept : sert de filtre d'exploration (« je travaille sur une app front »). */
export const CONTEXTS = ['frontend', 'backend', 'data', 'infra', 'library', 'mobile', 'ai'] as const;

/** Relations entre fiches : elles alimentent la navigation de proche en proche. */
export const RELATIONS = ['alternative', 'combined-with', 'evolves-to', 'confused-with', 'specializes', 'part-of'] as const;

const lang = z.enum(['ts', 'java', 'python', 'rust']);

/**
 * Champs propres à une fiche (product.md §5). Une page sans `tldr` est une page
 * ordinaire (accueil, niveau, comparateur) et n'affiche pas le gabarit de fiche.
 */
const fiche = z.object({
	aka: z.array(z.string()).default([]),
	tldr: z.string().optional(),
	signals: z.array(z.string()).default([]),
	useWhen: z.array(z.string()).default([]),
	avoidWhen: z.array(z.string()).default([]),
	contexts: z.array(z.enum(CONTEXTS)).default([]),
	seenIn: z
		.array(z.object({ where: z.string(), how: z.string() }))
		.default([]),
	tradeoffs: z.record(z.string(), z.number().int().min(1).max(5)).optional(),
	related: z
		.array(z.object({ id: z.string(), rel: z.enum(RELATIONS), note: z.string().optional() }))
		.default([]),
	/**
	 * Fiches traduites seulement. Le reste (sources, relations, compromis…) est repris de la
	 * fiche française : on ne traduit que les notes de relation, par id.
	 */
	notes: z.record(z.string(), z.string()).default({}),
	/** Empreinte de la version française traduite, posée par `pnpm i18n --stamp`. */
	translationOf: z.string().optional(),
	/** Fichier par langage, relatif à examples/. Les régions sont choisies dans le MDX. */
	code: z.partialRecord(lang, z.string()).optional(),
	runnable: z.object({ path: z.string(), command: z.string() }).optional(),
	/** Ids de src/data/sources.yaml, source d'origine en premier. */
	sources: z.array(z.string()).default([]),
});

export const collections = {
	docs: defineCollection({ loader: docsLoader(), schema: docsSchema({ extend: fiche }) }),
};
