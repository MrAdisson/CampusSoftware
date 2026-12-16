import { describe, expect, it } from 'vitest';
import { type Gateway, KeyStore, type Payment, PaymentApi, type PaymentRequest } from './payments';

/** Prestataire factice : il débite une fois par clé, et peut perdre sa réponse ou attendre. */
class FakeGateway implements Gateway {
	calls = 0;
	readonly debits = new Map<string, Payment>();
	loseNextResponse = false;
	gate: Promise<void> = Promise.resolve();

	async charge(key: string, request: PaymentRequest): Promise<Payment> {
		this.calls++;
		await this.gate;
		const payment = this.debits.get(key) ?? {
			id: `pay-${this.debits.size + 1}`,
			amountCents: request.amountCents,
		};
		this.debits.set(key, payment);
		if (this.loseNextResponse) {
			this.loseNextResponse = false;
			throw new Error('délai dépassé');
		}
		return payment;
	}
}

const request: PaymentRequest = { orderId: 'order-42', amountCents: 9000 };
const paid = { status: 'paid', payment: { id: 'pay-1', amountCents: 9000 } };

const setup = () => {
	const gateway = new FakeGateway();
	return { gateway, api: new PaymentApi(new KeyStore(), gateway) };
};

describe('Idempotence : paiement rejoué', () => {
	it('rejoue la réponse sans rappeler le prestataire', async () => {
		const { gateway, api } = setup();
		expect(await api.charge('key-1', request)).toEqual(paid);
		expect(await api.charge('key-1', request)).toEqual(paid);
		expect(gateway.calls).toBe(1);
	});

	it('deux clés différentes font deux paiements, même à contenu égal', async () => {
		const { gateway, api } = setup();
		await api.charge('key-1', request);
		await api.charge('key-2', request);
		expect(gateway.debits.size).toBe(2);
	});

	it('refuse la même clé avec un autre contenu', async () => {
		const { gateway, api } = setup();
		await api.charge('key-1', request);
		expect(await api.charge('key-1', { ...request, amountCents: 100 })).toEqual({ status: 'mismatch' });
		expect(gateway.calls).toBe(1);
	});

	it('refuse la seconde requête tant que la première tourne', async () => {
		const { gateway, api } = setup();
		let open = () => {};
		gateway.gate = new Promise<void>((resolve) => {
			open = resolve;
		});

		const first = api.charge('key-1', request);
		expect(await api.charge('key-1', request)).toEqual({ status: 'in-progress' });

		open();
		expect(await first).toEqual(paid);
		expect(await api.charge('key-1', request)).toEqual(paid);
		expect(gateway.calls).toBe(1);
	});

	it('reprend après une réponse perdue, sans second débit', async () => {
		const { gateway, api } = setup();
		gateway.loseNextResponse = true;
		await expect(api.charge('key-1', request)).rejects.toThrow('délai dépassé');

		expect(await api.charge('key-1', request)).toEqual(paid);
		expect(gateway.calls).toBe(2);
		expect(gateway.debits.size).toBe(1);
	});
});
