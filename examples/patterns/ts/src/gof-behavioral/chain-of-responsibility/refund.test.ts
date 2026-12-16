import { describe, expect, it, vi } from 'vitest';
import { audit, decide, firstOf, pipeline, refundDesk, rejectDuplicates, upTo } from './refund';

const request = (amountCents: number, daysBeforeEvent = 30) => ({
	orderId: 'o-1',
	amountCents,
	daysBeforeEvent,
});

describe.each([
	['maillons liés (GoF)', refundDesk.handle.bind(refundDesk)],
	['liste de fonctions', decide],
])('Chain of Responsibility : %s', (_, handle) => {
	it('un seul maillon traite la demande', () => {
		expect(handle(request(3_000))).toEqual({ by: 'automatique', approved: true });
		expect(handle(request(15_000))).toEqual({ by: 'support', approved: true });
	});

	it('un maillon peut traiter en refusant, et l’ordre lui donne la priorité', () => {
		expect(handle(request(3_000, -1))).toEqual({ by: 'règlement', approved: false });
	});

	it('une demande que personne ne traite ressort sans décision', () => {
		expect(handle(request(150_000))).toBeUndefined();
	});
});

describe('Chain of Responsibility : ordre et fin de chaîne', () => {
	it('les maillons après celui qui décide ne sont pas appelés', () => {
		const after = vi.fn();
		firstOf(upTo(5_000, 'automatique'), after)(request(3_000));
		expect(after).not.toHaveBeenCalled();
	});

	it('un maillon large placé trop tôt masque les suivants', () => {
		const wrongOrder = firstOf(upTo(20_000, 'support'), upTo(5_000, 'automatique'));
		expect(wrongOrder(request(3_000))?.by).toBe('support');
	});

	it('un dernier maillon qui accepte tout garantit une réponse', () => {
		const complete = firstOf(decide, () => ({ by: 'responsable', approved: false }));
		expect(complete(request(150_000))?.by).toBe('responsable');
	});
});

describe('Chain of Responsibility : forme middleware', () => {
	it('chaque maillon agit puis transmet, avant et après', () => {
		const log: string[] = [];
		const handle = pipeline([audit(log), rejectDuplicates()], decide);
		expect(handle(request(3_000))?.by).toBe('automatique');
		expect(log).toEqual(['→ o-1', '← automatique']);
	});

	it('un maillon coupe la chaîne en n’appelant pas next', () => {
		const last = vi.fn(decide);
		const handle = pipeline([rejectDuplicates()], last);
		handle(request(3_000));
		expect(handle(request(3_000))).toEqual({ by: 'doublon', approved: false });
		expect(last).toHaveBeenCalledTimes(1);
	});

	it('l’ordre compte : l’audit placé après le contrôle ne voit pas les doublons', () => {
		const outside: string[] = [];
		const inside: string[] = [];
		const first = pipeline([audit(outside), rejectDuplicates()], decide);
		const second = pipeline([rejectDuplicates(), audit(inside)], decide);
		for (const handle of [first, second]) {
			handle(request(3_000));
			handle(request(3_000));
		}
		expect(outside).toEqual(['→ o-1', '← automatique', '→ o-1', '← doublon']);
		expect(inside).toEqual(['→ o-1', '← automatique']);
	});
});
