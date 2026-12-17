import { describe, expect, it } from 'vitest';
import { EmailTemplate, shallowDuplicate } from './email-template';

const welcome = () =>
	new EmailTemplate(
		'Bienvenue',
		'Bienvenue chez nous',
		[
			{ kind: 'title', content: 'Bonjour !' },
			{ kind: 'button', content: 'Découvrir' },
		],
		['onboarding'],
	);

describe('Prototype : dupliquer un modèle d’e-mail', () => {
	it('la copie superficielle partage les blocs avec l’original', () => {
		const original = welcome();
		const copy = shallowDuplicate(original);
		copy.name = 'Relance';
		copy.blocks[0]!.content = 'On ne vous voit plus !'; // on modifie la copie…
		expect(original.name).toBe('Bienvenue');
		expect(original.blocks[0]!.content).toBe('On ne vous voit plus !'); // …et l'original change : c'est le bug.
	});

	it('clone() rend une copie indépendante, avec les changements demandés', () => {
		const original = welcome();
		const reminder = original.clone({ name: 'Relance J+7', subject: 'Vous nous manquez' });
		reminder.blocks[0]!.content = 'On ne vous voit plus !';
		reminder.tags.push('relance');
		expect(original.blocks[0]!.content).toBe('Bonjour !');
		expect(original.tags).toEqual(['onboarding']);
		expect(reminder).toBeInstanceOf(EmailTemplate);
		expect(reminder.subject).toBe('Vous nous manquez');
	});
});
