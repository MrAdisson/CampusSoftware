import { describe, expect, it } from 'vitest';
import { commit, Editor, type History, redo, RestorePoints, shallowPhoto, undo } from './editor';

function editorWith(...lines: string[]) {
	const editor = new Editor();
	for (const line of lines) editor.append(line);
	return editor;
}

describe('Memento : un éditeur de texte', () => {
	it('revient à l’état exact de la photo', () => {
		const editor = editorWith('the colour', 'the color');
		const points = new RestorePoints(editor);
		points.save('avant « Remplacer tout »');
		editor.replaceAll('colour', 'color');
		editor.bookmark(0);
		expect(editor.lines).toEqual(['the color', 'the color']);

		expect(points.undo()).toBe('avant « Remplacer tout »');
		expect(editor.lines).toEqual(['the colour', 'the color']);
		expect(editor.bookmarks.size).toBe(0);
		expect(points.undo()).toBeUndefined();
	});

	it('« Remplacer tout » ne s’inverse pas : l’opération inverse abîme le texte', () => {
		const editor = editorWith('the colour', 'the color');
		editor.replaceAll('colour', 'color');
		editor.replaceAll('color', 'colour'); // la tentative d'annulation
		expect(editor.lines).toEqual(['the colour', 'the colour']); // la 2e ligne a changé
	});

	it('l’historique ne voit pas l’état et ne peut pas modifier la photo', () => {
		const snapshot = editorWith('a').save('v1');
		expect(Object.keys(snapshot)).toEqual(['label', 'restore']);
		expect(JSON.stringify(snapshot)).toBe('{"label":"v1"}');
		expect(() => Object.assign(snapshot, { label: 'v2' })).toThrow(TypeError);
	});

	it('la photo partage ce qui n’a pas changé', () => {
		const editor = editorWith('a', 'b');
		const { lines, bookmarks } = editor;
		editor.save('v1');
		expect(editor.lines).toBe(lines); // prendre la photo ne copie rien
		editor.replaceAll('a', 'A');
		expect(editor.lines).not.toBe(lines); // seules les lignes sont copiées
		expect(editor.bookmarks).toBe(bookmarks);
	});

	it('l’historique est borné', () => {
		const points = new RestorePoints(new Editor(), 2);
		for (const label of ['a', 'b', 'c']) points.save(label);
		expect(points.labels).toEqual(['b', 'c']);
	});

	it('variante immuable : annuler, rétablir, puis repartir', () => {
		let h: History<string> = { past: [], present: 'v1', future: [] };
		h = commit(h, 'v2');
		h = undo(h);
		expect(h.present).toBe('v1');
		expect(redo(h).present).toBe('v2');
		h = commit(h, 'v3');
		expect(h.future).toEqual([]);
		expect(undo(undo(h)).present).toBe('v1'); // rien de plus à annuler
	});

	it('pièges : copie superficielle, et structuredClone sur un champ privé', () => {
		const photo = shallowPhoto();
		expect(photo.title).toBe('Notes');
		expect(photo.lines).toHaveLength(2); // la photo a changé avec l'original
		expect(structuredClone(editorWith('a'))).toEqual({}); // `#state` n'est pas copié
	});
});
