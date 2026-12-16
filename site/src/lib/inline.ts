/**
 * Mise en forme en ligne des textes du frontmatter (carte mémo, « où on le rencontre »,
 * notes de relation) : `code`, **gras** et [[id]] (lien vers une fiche, comme <Ref> dans
 * le corps). Le HTML est échappé d'abord, pour qu'un `Map<String, Strategy>` reste du
 * texte et ne devienne pas une balise. À afficher avec le composant <Inline>.
 */
const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** `ref` reçoit l'id cité et le texte voulu (absent : le titre du catalogue) et rend du HTML. */
export function inline(text: string, ref: (id: string, label?: string) => string): string {
	return escapeHtml(text)
		.replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => ref(id, label))
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
