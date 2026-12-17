/**
 * Memento · un éditeur de texte avec points de restauration.
 * L'éditeur prend lui-même la photo de son état. L'historique garde les photos, sans les lire.
 */

// #region originator
/** Ce que voit l'historique : un nom, et de quoi revenir en arrière. Rien de l'état. */
export interface Snapshot {
	readonly label: string;
	restore(): void;
}

interface EditorState {
	readonly lines: readonly string[];
	readonly bookmarks: ReadonlySet<number>; // numéros de lignes
}

export class Editor {
	#state: EditorState = { lines: [], bookmarks: new Set() };

	get lines(): readonly string[] {
		return this.#state.lines;
	}
	get bookmarks(): ReadonlySet<number> {
		return this.#state.bookmarks;
	}

	// Chaque changement remplace l'état, sans modifier l'ancien : les photos restent justes.
	append(line: string): void {
		this.#state = { ...this.#state, lines: [...this.lines, line] };
	}
	bookmark(line: number): void {
		this.#state = { ...this.#state, bookmarks: new Set(this.bookmarks).add(line) };
	}
	/** Sans inverse : après coup, on ne sait plus quels « to » existaient déjà. */
	replaceAll(from: string, to: string): void {
		this.#state = { ...this.#state, lines: this.lines.map((l) => l.replaceAll(from, to)) };
	}

	save(label: string): Snapshot {
		const saved = this.#state; // visible seulement depuis la fonction `restore`
		return Object.freeze({
			label,
			restore: () => {
				this.#state = saved;
			},
		});
	}
}
// #endregion originator

// #region caretaker
/** Le gardien : il sait quand sauver et quand revenir, pas ce que contient une photo. */
export class RestorePoints {
	private readonly points: Snapshot[] = [];

	constructor(
		private readonly editor: Editor,
		private readonly limit = 20,
	) {}

	save(label: string): void {
		this.points.push(this.editor.save(label));
		if (this.points.length > this.limit) this.points.shift(); // la plus ancienne est oubliée
	}

	undo(): string | undefined {
		const point = this.points.pop();
		point?.restore();
		return point?.label;
	}

	get labels(): string[] {
		return this.points.map((p) => p.label);
	}
}
// #endregion caretaker

// #region history
/** Si l'état est immuable et n'a rien à cacher, une pile d'anciens états suffit. */
export interface History<T> {
	readonly past: readonly T[];
	readonly present: T;
	readonly future: readonly T[];
}

export const commit = <T>(h: History<T>, next: T): History<T> => ({
	past: [...h.past, h.present],
	present: next,
	future: [], // une nouvelle action efface ce qu'on pouvait rétablir
});

export const undo = <T>(h: History<T>): History<T> =>
	h.past.length === 0
		? h
		: { past: h.past.slice(0, -1), present: h.past.at(-1) as T, future: [h.present, ...h.future] };

export const redo = <T>(h: History<T>): History<T> =>
	h.future.length === 0
		? h
		: { past: [...h.past, h.present], present: h.future[0] as T, future: h.future.slice(1) };
// #endregion history

// #region shallow
/** Le piège : `{ ...doc }` copie le titre, mais partage le tableau des lignes. */
export function shallowPhoto() {
	const doc = { title: 'Notes', lines: ['première ligne'] };
	const photo = { ...doc };
	doc.title = 'Brouillon';
	doc.lines.push('ajoutée après la photo');
	return photo; // le titre est l'ancien, mais les lignes sont les nouvelles
}
// #endregion shallow
