import { describe, expect, it } from 'vitest';
import { Primary, Replica, Session } from './replication';

describe('Modèles de cohérence : lecture sur un réplica en retard', () => {
	it('une lecture sur le réplica est périmée, puis converge', () => {
		const primary = new Primary();
		const replica = new Replica(primary);
		primary.write('order-42', 'en attente');
		replica.catchUp();

		primary.write('order-42', 'payée');
		expect(replica.get('order-42')).toBe('en attente');

		replica.catchUp();
		expect(replica.get('order-42')).toBe('payée');
	});

	it('la session relit sa propre écriture, même si le réplica est en retard', () => {
		const primary = new Primary();
		const replica = new Replica(primary);
		const buyer = new Session(primary);
		buyer.write('order-42', 'payée');

		expect(replica.get('order-42')).toBeUndefined();
		expect(buyer.read('order-42', replica)).toBe('payée');
	});

	it('la garantie vaut pour la session, pas pour les autres', () => {
		const primary = new Primary();
		const replica = new Replica(primary);
		const buyer = new Session(primary);
		const support = new Session(primary);
		buyer.write('order-42', 'payée');

		expect(support.read('order-42', replica)).toBeUndefined();
	});

	it('une session ne recule pas en changeant de réplica', () => {
		const primary = new Primary();
		const fresh = new Replica(primary);
		const late = new Replica(primary);
		primary.write('order-42', 'payée');
		fresh.catchUp();

		const support = new Session(primary);
		expect(support.read('order-42', fresh)).toBe('payée');
		expect(late.get('order-42')).toBeUndefined();
		expect(support.read('order-42', late)).toBe('payée');
	});
});
