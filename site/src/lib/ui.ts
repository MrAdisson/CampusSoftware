/**
 * Les deux langues du site, et tous les textes de l'interface.
 * Le français est à la racine, l'anglais sous /en/. Un texte manquant dans une langue
 * est une erreur de type : les deux dictionnaires ont la même forme.
 */
import type { Source, Usage } from './catalog';

export type Locale = 'fr' | 'en';
export const LOCALES: Locale[] = ['fr', 'en'];
/** Préfixe d'adresse d'une langue : '' ou '/en'. */
export const localePath = (locale: Locale) => (locale === 'fr' ? '' : `/${locale}`);

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** La langue d'une page, lue dans son adresse. */
export const localeOf = (url: URL): Locale => (/^\/en(\/|$)/.test(url.pathname.slice(base.length)) ? 'en' : 'fr');
/** La langue du contenu affiché : le français quand la page anglaise n'est pas encore traduite. */
export function contentLocaleOf(astro: { url: URL; locals: App.Locals }): Locale {
	// Hors d'une page Starlight (Explorer, Par problème…), lire `starlightRoute` lève une erreur.
	let isFallback: boolean | undefined;
	try {
		isFallback = astro.locals.starlightRoute.isFallback;
	} catch {}
	return isFallback ? 'fr' : localeOf(astro.url);
}

const fr = {
	usage: { essential: 'Essentiel', common: 'Courant', specialized: 'Spécialisé', historical: 'Historique' } as Record<Usage, string>,
	context: {
		frontend: 'Front', backend: 'Back', data: 'Données', infra: 'Infra', library: 'Bibliothèque / SDK', mobile: 'Mobile', ai: 'IA',
	} as Record<string, string>,
	relation: {
		alternative: 'Alternatives',
		'combined-with': 'Souvent combiné avec',
		'evolves-to': 'Évolue vers',
		'confused-with': 'Souvent confondu avec',
		specializes: 'Cas particulier de',
		'part-of': 'Fait partie de',
	} as Record<string, string>,
	sourceType: {
		article: 'Articles', book: 'Livres', doc: 'Documentation de référence', 'case-study': 'Retours d’expérience', talk: 'Conférences',
	} as Record<Source['type'], string>,
	/** Grilles de compromis : 5 = très bon pour ce critère. */
	tradeoff: {
		flexibility: 'Flexibilité / extensibilité',
		simplicity: 'Simplicité',
		testability: 'Testabilité',
		readability: 'Lisibilité',
		performance: 'Performance',
		evolvability: 'Évolutivité du domaine',
		deployability: 'Déployabilité indépendante',
		scalability: 'Scalabilité fine',
		fault_isolation: 'Isolation des pannes',
		operational_simplicity: 'Simplicité opérationnelle',
		cost: 'Coût d’exploitation (5 = peu cher)',
		data_consistency: 'Cohérence des données',
		team_autonomy: 'Autonomie des équipes',
		onboarding: 'Prise en main',
		framework_independence: 'Indépendance au framework',
		boilerplate: 'Peu de code de structure',
	} as Record<string, string>,
	planned: 'Fiche prévue, pas encore écrite',
	plannedShort: 'prévu',
	plannedLegend: 'Fiche prévue',
	otherLanguage: '',
	/** En haut d'une page affichée en français faute de traduction. */
	untranslated: '',
	place: "Place dans l'organisation",
	memo: 'Carte mémo',
	signals: 'Signaux : y penser quand…',
	useWhen: 'Utiliser quand',
	avoidWhen: 'Éviter quand',
	seenIn: 'Où on le rencontre',
	seenInId: 'ou-on-le-rencontre',
	runnable: 'Projet exécutable',
	runnableId: 'projet-executable',
	runnableText: (path: string, command: string) => `Dossier <code>${path}</code>, à lancer avec <code>${command}</code>`,
	related: 'Pour aller plus loin',
	citedIn: 'Cité aussi dans :',
	sources: 'Sources',
	origin: 'Source d’origine',
	citedBy: 'Citée par :',
	fullCode: 'Code complet et tests',
	outOfFive: (n: number) => `${n} sur 5`,
	showLines: 'Afficher les {n} lignes',
	fold: 'Replier',
	findPlaceholder: 'Décris un problème ou cherche un pattern…',
	findLabel: 'Chercher une fiche par problème ou par nom',
	findResults: 'Fiches trouvées',
	findNone: 'Aucune fiche écrite ne correspond.',
};

const en: typeof fr = {
	usage: { essential: 'Essential', common: 'Common', specialized: 'Specialized', historical: 'Historical' },
	context: {
		frontend: 'Frontend', backend: 'Backend', data: 'Data', infra: 'Infrastructure', library: 'Library / SDK', mobile: 'Mobile', ai: 'AI',
	},
	relation: {
		alternative: 'Alternatives',
		'combined-with': 'Often combined with',
		'evolves-to': 'Evolves into',
		'confused-with': 'Often confused with',
		specializes: 'A special case of',
		'part-of': 'Part of',
	},
	sourceType: { article: 'Articles', book: 'Books', doc: 'Reference documentation', 'case-study': 'Case studies', talk: 'Talks' },
	tradeoff: {
		flexibility: 'Flexibility / extensibility',
		simplicity: 'Simplicity',
		testability: 'Testability',
		readability: 'Readability',
		performance: 'Performance',
		evolvability: 'Ease of evolving the domain',
		deployability: 'Independent deployability',
		scalability: 'Fine-grained scalability',
		fault_isolation: 'Fault isolation',
		operational_simplicity: 'Operational simplicity',
		cost: 'Running cost (5 = cheap)',
		data_consistency: 'Data consistency',
		team_autonomy: 'Team autonomy',
		onboarding: 'Ease of onboarding',
		framework_independence: 'Framework independence',
		boilerplate: 'Little boilerplate',
	},
	planned: 'Planned page, not written yet',
	plannedShort: 'planned',
	plannedLegend: 'Planned page',
	otherLanguage: 'in French for now',
	untranslated: 'This page has not been translated yet. Here is the French version.',
	place: 'Where this belongs',
	memo: 'At a glance',
	signals: 'Signals: think of it when…',
	useWhen: 'Use it when',
	avoidWhen: 'Avoid it when',
	seenIn: 'Where you meet it',
	seenInId: 'where-you-meet-it',
	runnable: 'Runnable project',
	runnableId: 'runnable-project',
	runnableText: (path, command) => `Folder <code>${path}</code>, run it with <code>${command}</code>`,
	related: 'Going further',
	citedIn: 'Also mentioned in:',
	sources: 'Sources',
	origin: 'Original source',
	citedBy: 'Cited by:',
	fullCode: 'Full code and tests',
	outOfFive: (n) => `${n} out of 5`,
	showLines: 'Show all {n} lines',
	fold: 'Collapse',
	findPlaceholder: 'Describe a problem or search for a pattern…',
	findLabel: 'Find a page by problem or by name',
	findResults: 'Matching pages',
	findNone: 'No written page matches.',
};

export const ui: Record<Locale, typeof fr> = { fr, en };
