/**
 * Références croisées entre fiches. Module JS pur : utilisé par le site (liens retour)
 * et par `pnpm refs` (rapport de ce qu'il reste à relier).
 *
 * Une fiche cite un concept de trois façons :
 *   - dans son frontmatter : related: [{ id, rel, note }]
 *   - dans les textes du frontmatter (signaux, « éviter quand »…) : [[state]] ou [[state|l'état]]
 *   - dans son texte : <Ref id="state" /> ou <Ref id="state">l'état</Ref>
 * Dans tous les cas, le lien se crée tout seul le jour où la fiche cible est publiée.
 */

const REF_TAG = /<Ref\s+id=["']([\w-]+)["']/g;

/** Les ids cités par des balises <Ref> dans le corps MDX. */
export function refsInBody(body = '') {
	return [...body.matchAll(REF_TAG)].map((m) => m[1]);
}

/** Les textes de la carte mémo et de « Où on le rencontre », réunis. */
export function memoText(data = {}) {
	const { tldr = '', signals = [], useWhen = [], avoidWhen = [], seenIn = [] } = data;
	return [tldr, ...signals, ...useWhen, ...avoidWhen, ...seenIn.flatMap((s) => [s.where, s.how])].join('\n');
}

/** Les ids cités par [[id]] ou [[id|texte]] dans un texte du frontmatter. */
export function refsInMemo(text = '') {
	return [...text.matchAll(/\[\[([\w-]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1]);
}

/** Tous les ids qu'une fiche cite, frontmatter et texte confondus, sans doublon. */
export function citedIds({ data = {}, body = '' }) {
	const related = data.related ?? [];
	const notes = related.map((r) => r.note ?? '').join('\n');
	return [...new Set([...related.map((r) => r.id), ...refsInMemo(`${memoText(data)}\n${notes}`), ...refsInBody(body)])];
}

/**
 * Le texte « lisible » d'une fiche : sans blocs de code, code en ligne, balises <Ref>,
 * imports ni composants. Sert à repérer les noms de concepts écrits en texte brut.
 */
export function proseOf(body = '') {
	return body
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/`[^`\n]*`/g, ' ')
		.replace(/\[\[[^\]]+\]\]/g, ' ')
		.replace(/<Ref\b[^>]*\/>/g, ' ')
		.replace(/<Ref\b[^>]*>[\s\S]*?<\/Ref>/g, ' ')
		.replace(/^import .*$/gm, ' ')
		.replace(/<[^>\n]+>/g, ' ');
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Noms de concepts du catalogue écrits en texte brut dans une fiche, donc pas encore
 * reliés. On cherche le titre exact (et sa forme française), avec la casse, en mot entier.
 * Les titres trop courts ou trop génériques sont ignorés pour limiter le bruit.
 * En anglais, « State », « Command » ou « Proxy » en début de phrase sont des mots ordinaires :
 * un titre d'un seul mot ne compte qu'au milieu d'une phrase, où la majuscule désigne le pattern.
 */
export function plainMentions(body, concepts, selfId, { english = false, aka = [] } = {}) {
	let prose = proseOf(body);
	// Le nom de la fiche elle-même d'abord : sur « API Gateway », « Amazon API Gateway » ne cite pas « Gateway ».
	const self = concepts.find((c) => c.id === selfId);
	// Ses autres noms aussi : sur « LLM Gateway », « GenAI Gateway » ne cite pas « Gateway ».
	for (const name of [self?.title, self?.fr, ...aka]) if (name) prose = prose.replaceAll(name, ' ');
	// Titres les plus longs d'abord, puis on efface ce qui a été trouvé :
	// « Anemic Domain Model » ne doit pas signaler aussi « Domain Model ».
	const names = concepts
		.filter((c) => c.id !== selfId)
		.flatMap((c) => [c.title, c.fr].filter((n) => n && n.length >= 5).map((name) => ({ id: c.id, name })))
		.sort((a, b) => b.name.length - a.name.length);
	const found = new Map();
	for (const { id, name } of names) {
		const before = english && !name.includes(' ') ? '(?<=[a-z,;:] )' : '(?<![\\w-])';
		const re = new RegExp(`${before}${escape(name)}(?![\\w-])`, 'g');
		if (!re.test(prose)) continue;
		if (!found.has(id)) found.set(id, { id, name });
		prose = prose.replace(re, ' ');
	}
	return [...found.values()];
}
