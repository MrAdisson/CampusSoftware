/**
 * Mise en forme en ligne des textes du frontmatter (carte mémo, « où on le rencontre »,
 * notes de relation) : `code`, **gras** et [[id]] (lien vers une fiche, comme <Ref> dans
 * le corps). Le HTML est échappé d'abord, pour qu'un `Map<String, Strategy>` reste du
 * texte et ne devienne pas une balise. À afficher avec le composant <Inline>.
 */
import { parse } from 'yaml';
import acronymsRaw from '../data/acronyms.yaml?raw';
import { acronymPattern } from './acronyms.mjs';

export const acronyms: Record<string, string> = parse(acronymsRaw);
const pattern = acronymPattern(acronyms);

const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** `ref` reçoit l'id cité et le texte voulu (absent : le titre du catalogue) et rend du HTML. */
/** Explique au survol les sigles du texte, hors du code et des balises. */
const explain = (html: string) =>
	html
		.split(/(<code>.*?<\/code>|<[^>]+>)/)
		.map((part, i) => (i % 2 ? part : part.replace(pattern, (term) => `<abbr title="${escapeHtml(acronyms[term])}">${term}</abbr>`)))
		.join('');

export function inline(text: string, ref: (id: string, label?: string) => string): string {
	const html = escapeHtml(text)
		.replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => ref(id, label))
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
	return explain(html);
}

/** Le même texte sans mise en forme, pour les données et la recherche. */
export const plain = (text: string, title: (id: string) => string): string =>
	text.replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => label ?? title(id)).replace(/`|\*\*/g, '');
