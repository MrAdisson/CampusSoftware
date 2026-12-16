/**
 * Mise en forme en ligne des textes du frontmatter (carte mémo, « où on le rencontre »,
 * notes de relation) : `code` et **gras**. Le HTML est échappé d'abord, pour qu'un
 * `Map<String, Strategy>` reste du texte et ne devienne pas une balise.
 */
const escapeHtml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function inline(text: string): string {
	return escapeHtml(text)
		.replace(/`([^`]+)`/g, '<code>$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}
