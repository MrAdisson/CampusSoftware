/**
 * Mise en forme en ligne des textes du frontmatter (carte mémo, « où on le rencontre »,
 * notes de relation) : `code`, **gras** et [[id]] (lien vers une fiche, comme <Ref> dans
 * le corps). Le HTML est échappé d'abord, pour qu'un `Map<String, Strategy>` reste du
 * texte et ne devienne pas une balise. À afficher avec le composant <Inline>.
 */
import { parse } from 'yaml';
import acronymsFr from '../data/acronyms.yaml?raw';
import acronymsEn from '../data/acronyms.en.yaml?raw';
import { acronymPattern } from './acronyms.mjs';
import { frenchSpaces } from './french-spacing.mjs';
import type { Locale } from './ui';

export const acronyms: Record<Locale, Record<string, string>> = { fr: parse(acronymsFr), en: parse(acronymsEn) };
const patterns = { fr: acronymPattern(acronyms.fr), en: acronymPattern(acronyms.en) };

const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** `ref` reçoit l'id cité et le texte voulu (absent : le titre du catalogue) et rend du HTML. */
/** Sigles expliqués au survol et espaces insécables, hors du code et des balises. */
const explain = (html: string, locale: Locale) =>
	html
		.split(/(<code>.*?<\/code>|<[^>]+>)/)
		.map((part, i) => (i % 2 ? part : frenchSpaces(part).replace(patterns[locale], (term) => `<abbr title="${escapeHtml(acronyms[locale][term])}">${term}</abbr>`)))
		.join('');

/** *italique*, comme en Markdown : un astérisque collé au mot, hors du code. */
const ITALIC = /(^|[^*\w])\*(?![\s*])([^*]+?)\*(?![*\w])/g;
const italic = (html: string) =>
	html
		.split(/(<code>.*?<\/code>)/)
		.map((part, i) => (i % 2 ? part : part.replace(ITALIC, '$1<em>$2</em>')))
		.join('');

export function inline(text: string, locale: Locale, ref: (id: string, label?: string) => string): string {
	const html = escapeHtml(text)
		.replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => ref(id, label))
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
	return explain(italic(html), locale);
}

/** Le même texte sans mise en forme, pour les données et la recherche. */
export const plain = (text: string, title: (id: string) => string): string =>
	text
		.replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => label ?? title(id))
		.replace(/\*\*/g, '')
		.replace(ITALIC, '$1$2')
		.replace(/`/g, '');
