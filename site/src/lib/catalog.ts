/**
 * Accès au catalogue maître (src/data/catalog.yaml) et à la bibliographie (src/data/sources.yaml).
 * Toutes les vues générées (carte, niveaux, symptômes, bibliographie) passent par ici.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { parse } from 'yaml';
import catalogRaw from '../data/catalog.yaml?raw';
import sourcesRaw from '../data/sources.yaml?raw';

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
	entry?: CollectionEntry<'docs'>;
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
}

export const USAGE_ORDER: Usage[] = ['essential', 'common', 'specialized', 'historical'];
export const USAGE_LABEL: Record<Usage, string> = {
	essential: 'Essentiel',
	common: 'Courant',
	specialized: 'Spécialisé',
	historical: 'Historique',
};
export const CONTEXT_LABEL: Record<string, string> = {
	frontend: 'Front',
	backend: 'Back',
	data: 'Données',
	infra: 'Infra',
	library: 'Bibliothèque / SDK',
	mobile: 'Mobile',
	ai: 'IA',
};
export const RELATION_LABEL: Record<string, string> = {
	alternative: 'Alternatives',
	'combined-with': 'Souvent combiné avec',
	'evolves-to': 'Évolue vers',
	'confused-with': 'Souvent confondu avec',
	specializes: 'Cas particulier de',
	'part-of': 'Fait partie de',
};
export const RELATIONS_ORDER = ['alternative', 'confused-with', 'combined-with', 'evolves-to', 'specializes', 'part-of'];
export const SOURCE_TYPE_LABEL: Record<Source['type'], string> = {
	article: 'Articles',
	book: 'Livres',
	doc: 'Documentation de référence',
	'case-study': 'Retours d’expérience',
	talk: 'Conférences',
};

export const levels: Level[] = parse(catalogRaw).levels;

/** Garde-fou : une virgule non protégée dans un `{ ... }` YAML crée des clés parasites. */
const ITEM_KEYS = new Set(['id', 'title', 'fr', 'usage', 'alsoIn']);
const seen = new Set<string>();
for (const level of levels)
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
	if (!s.title || !s.author || !s.url || !(s.type in SOURCE_TYPE_LABEL))
		throw new Error(`sources.yaml, « ${s.id} » : il faut title, author, url et un type connu (${Object.keys(SOURCE_TYPE_LABEL).join(', ')})`);
export const sourceById = new Map(sources.map((s) => [s.id, s]));

/** Préfixe une URL interne par le chemin de base du site (GitHub Pages : /CampusSoftware/). */
export const withBase = (path: string) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`;

export const levelHref = (level: string) => withBase(`/${level}/`);
export const familyHref = (level: string, family: string) => withBase(`/${level}/#${family}`);
export const conceptHref = (level: string, family: string, id: string) => withBase(`/${level}/${family}/${id}/`);

const byUsage = (a: CatalogItem, b: CatalogItem) =>
	USAGE_ORDER.indexOf(a.usage) - USAGE_ORDER.indexOf(b.usage) || a.title.localeCompare(b.title);

let cache: Concept[] | undefined;

/** Tous les concepts du catalogue, triés selon la règle d'organisation (usage puis alphabétique). */
export async function getConcepts(): Promise<Concept[]> {
	if (cache) return cache;
	const entries = await getCollection('docs');
	const byPath = new Map(entries.map((e) => [e.id, e]));
	cache = levels.flatMap((level) =>
		level.families.flatMap((family) =>
			[...family.items].sort(byUsage).map((item) => ({
				...item,
				level,
				family,
				href: conceptHref(level.id, family.id, item.id),
				entry: byPath.get(`${level.id}/${family.id}/${item.id}`),
			})),
		),
	);
	return cache;
}

export async function getConcept(id: string): Promise<Concept | undefined> {
	return (await getConcepts()).find((c) => c.id === id);
}

/** Retrouve le concept qui correspond à une page (id de collection = chemin). */
export async function conceptForEntry(entryId: string): Promise<Concept | undefined> {
	return (await getConcepts()).find((c) => `${c.level.id}/${c.family.id}/${c.id}` === entryId);
}
