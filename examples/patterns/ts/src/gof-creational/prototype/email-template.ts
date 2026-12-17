/**
 * Prototype · le bouton « Dupliquer » : on part d'un modèle d'e-mail déjà configuré
 * (objet, blocs de contenu, étiquettes) et on change seulement ce qui diffère.
 */

export interface Block {
	kind: 'title' | 'text' | 'button';
	content: string;
}

// #region before
// AVANT : une copie superficielle partage les objets imbriqués.
export function shallowDuplicate(template: EmailTemplate): EmailTemplate {
	return Object.assign(Object.create(Object.getPrototypeOf(template)), template);
}
// #endregion before

// #region prototype
export class EmailTemplate {
	constructor(
		public name: string,
		public subject: string,
		public blocks: Block[],
		public tags: string[],
	) {}

	/**
	 * Le prototype sait se copier lui-même, y compris ses objets imbriqués.
	 * L'appelant n'a pas besoin de connaître la classe concrète ni sa structure.
	 */
	clone(changes: Partial<Pick<EmailTemplate, 'name' | 'subject'>> = {}): EmailTemplate {
		return new EmailTemplate(
			changes.name ?? this.name,
			changes.subject ?? this.subject,
			this.blocks.map((b) => ({ ...b })), // copie de ce qui est modifiable
			[...this.tags],
		);
	}
}

// const reminder = welcome.clone({ name: 'Relance J+7', subject: 'Vous nous manquez' });
// #endregion prototype
