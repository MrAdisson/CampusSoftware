/**
 * Accès au catalogue maître (src/data/catalog.yaml) et à la bibliographie (src/data/sources.yaml).
 * Toutes les vues générées (carte, niveaux, symptômes, bibliographie) passent par ici.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { parse } from 'yaml';
import catalogRaw from '../data/catalog.yaml?raw';
import sourcesRaw from '../data/sources.yaml?raw';
import { type Locale, localePath } from './ui';

export type Usage = 'essential' | 'common' | 'specialized' | 'historical';

export interface CatalogItem {
	id: string;
	title: string;
	fr?: string;
	usage: Usage;
	alsoIn?: string[];
}
export interface Family {
	id: string;
	label: string;
	items: CatalogItem[];
}
export interface Level {
	id: string;
	num: number;
	label: string;
	zoom: string;
	families: Family[];
}

/** Un concept du catalogue, situé dans l'organisation, avec sa fiche si elle existe. */
export interface Concept extends CatalogItem {
	level: Level;
	family: Family;
	href: string;
	/** La fiche dans la langue demandée, sinon la française. */
	entry?: CollectionEntry<'docs'>;
	/** Faux quand `entry` est la fiche française, faute de traduction. */
	translated: boolean;
}

export interface Source {
	id: string;
	title: string;
	author: string;
	year?: number | string;
	url: string;
	type: 'article' | 'book' | 'doc' | 'case-study' | 'talk';
	origin?: boolean;
	note?: string;
	titleEn?: string;
	authorEn?: string;
	noteEn?: string;
}

export const USAGE_ORDER: Usage[] = ['essential', 'common', 'specialized', 'historical'];
export const RELATIONS_ORDER = ['alternative', 'confused-with', 'combined-with', 'evolves-to', 'specializes', 'part-of'];
const SOURCE_TYPES: Source['type'][] = ['article', 'book', 'doc', 'case-study', 'talk'];

type Raw<T> = T & { labelEn: string; zoomEn?: string };
const raw: Raw<Level>[] = parse(catalogRaw).levels;
const localized = (locale: Locale): Level[] =>
	raw.map((l) => ({
		...l,
		label: locale === 'en' ? l.labelEn : l.label,
		zoom: locale === 'en' ? l.zoomEn! : l.zoom,
		families: (l.families as Raw<Family>[]).map((f) => ({ ...f, label: locale === 'en' ? f.labelEn : f.label })),
	}));
for (const l of raw)
	for (const x of [l, ...(l.families as Raw<Family>[])]) if (!x.labelEn) throw new Error(`catalog.yaml, « ${x.id} » : labelEn manquant`);
const levelsByLocale: Record<Locale, Level[]> = { fr: localized('fr'), en: localized('en') };
/** Les niveaux et leurs familles, dans une langue. */
export const getLevels = (locale: Locale) => levelsByLocale[locale];

/** Garde-fou : une virgule non protégée dans un `{ ... }` YAML crée des clés parasites. */
const ITEM_KEYS = new Set(['id', 'title', 'fr', 'usage', 'alsoIn']);
const seen = new Set<string>();
for (const level of raw)
	for (const family of level.families)
		for (const item of family.items) {
			const extra = Object.keys(item).filter((k) => !ITEM_KEYS.has(k));
			if (extra.length) throw new Error(`catalog.yaml, « ${item.id} » : clés inattendues ${extra.join(', ')} (virgule à mettre entre guillemets ?)`);
			if (!USAGE_ORDER.includes(item.usage)) throw new Error(`catalog.yaml, « ${item.id} » : usage inconnu « ${item.usage} »`);
			if (seen.has(item.id)) throw new Error(`catalog.yaml : id en double « ${item.id} »`);
			seen.add(item.id);
		}

const sourcesMap: Record<string, Omit<Source, 'id'>> = parse(sourcesRaw);
export const sources: Source[] = Object.entries(sourcesMap).map(([id, s]) => ({ id, ...s }));
for (const s of sources)
	if (!s.title || !s.author || !s.url || !SOURCE_TYPES.includes(s.type))
		throw new Error(`sources.yaml, « ${s.id} » : il faut title, author, url et un type connu (${SOURCE_TYPES.join(', ')})`);
/** Une source dans une langue. Une note pas encore traduite est masquée, plutôt qu'affichée en français. */
export const localizeSource = (s: Source, locale: Locale): Source =>
	locale === 'fr' ? s : { ...s, title: s.titleEn ?? s.title, author: s.authorEn ?? s.author, note: s.noteEn };
export const sourceById = new Map(sources.map((s) => [s.id, s]));

/** Préfixe une URL interne par le chemin de base du site (GitHub Pages : /CampusSoftware/). */
export const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

/** La même chose pour une page du site, dans une langue : `pageHref('en', '/explore/')`. */
export const pageHref = (locale: Locale, path: string) => withBase(`${localePath(locale)}${path}`);
export const levelHref = (locale: Locale, level: string) => pageHref(locale, `/${level}/`);
export const familyHref = (locale: Locale, level: string, family: string) => pageHref(locale, `/${level}/#${family}`);

const byUsage = (a: CatalogItem, b: CatalogItem) =>
	USAGE_ORDER.indexOf(a.usage) - USAGE_ORDER.indexOf(b.usage) || a.title.localeCompare(b.title);

type Entry = CollectionEntry<'docs'>;
/**
 * Une fiche traduite ne contient que du texte. Ce qui ne dépend pas de la langue (sources,
 * relations, grille de compromis, contextes, fichiers de code) vient de la fiche française.
 */
function merge(fr: Entry, en: Entry): Entry {
	const { notes } = en.data;
	const related = fr.data.related.map((r) => {
		if (r.note && !notes[r.id]) throw new Error(`${en.id} : note manquante pour la relation « ${r.id} »`);
		return { ...r, note: notes[r.id] };
	});
	const { contexts, tradeoffs, code, runnable, sources } = fr.data;
	return { ...en, data: { ...en.data, related, contexts, tradeoffs, code, runnable, sources } };
}

const cache: Partial<Record<Locale, Promise<Concept[]>>> = {};

/** Tous les concepts du catalogue, triés selon la règle d'organisation (usage puis alphabétique). */
export function getConcepts(locale: Locale): Promise<Concept[]> {
	return (cache[locale] ??= load(locale));
}

async function load(locale: Locale): Promise<Concept[]> {
	const byPath = new Map((await getCollection('docs')).map((e) => [e.id, e]));
	return getLevels(locale).flatMap((level) =>
		level.families.flatMap((family) =>
			[...family.items].sort(byUsage).map((item) => {
				const path = `${level.id}/${family.id}/${item.id}`;
				const fr = byPath.get(path);
				const own = locale === 'fr' ? undefined : byPath.get(`${locale}/${path}`);
				if (own && !fr) throw new Error(`${own.id} : pas de fiche française correspondante`);
				return {
					...item,
					// `fr` est l'autre nom du concept en français : il n'a pas sa place sur le site anglais.
					fr: locale === 'fr' ? item.fr : undefined,
					level,
					family,
					href: pageHref(locale, `/${path}/`),
					entry: fr && own ? merge(fr, own) : fr,
					translated: locale === 'fr' || Boolean(own),
				};
			}),
		),
	);
}

export async function getConcept(locale: Locale, id: string): Promise<Concept | undefined> {
	return (await getConcepts(locale)).find((c) => c.id === id);
}

/** Retrouve le concept qui correspond à une page (id de collection = chemin, avec la langue). */
export async function conceptForEntry(locale: Locale, entryId: string): Promise<Concept | undefined> {
	const path = entryId.replace(/^en\//, '');
	return (await getConcepts(locale)).find((c) => `${c.level.id}/${c.family.id}/${c.id}` === path);
}
