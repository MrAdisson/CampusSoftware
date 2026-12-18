// Généré depuis la fiche ux/interaction/undo-over-confirmation (bloc « undo-window.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type UndoWindow = {
	undo: () => boolean; // false si c'est trop tard
	flush: () => void; // exécuter tout de suite, par exemple quand la page se ferme
};

export function withUndoWindow(commit: () => void, delayMs: number): UndoWindow {
	let settled = false;
	const timer = setTimeout(() => {
		settled = true;
		commit();
	}, delayMs);

	return {
		undo: () => {
			if (settled) return false;
			settled = true;
			clearTimeout(timer);
			return true;
		},
		flush: () => {
			if (settled) return;
			settled = true;
			clearTimeout(timer);
			commit();
		},
	};
}
