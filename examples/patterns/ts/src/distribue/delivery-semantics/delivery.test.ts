import { describe, expect, it } from 'vitest';
import { atLeastOnce, atMostOnce, Broker, Tickets } from './delivery';

const crash = () => {
	throw new Error('panne');
};

const setup = () => {
	const broker = new Broker();
	broker.send('order-42');
	return { broker, tickets: new Tickets() };
};

describe('Sémantiques de livraison : panne du consommateur', () => {
	it('sans panne, les deux ordres donnent le même résultat', () => {
		for (const consume of [atMostOnce, atLeastOnce]) {
			const { broker, tickets } = setup();
			consume(broker, tickets.issue);
			consume(broker, tickets.issue);
			expect(tickets.issued).toEqual(['billet order-42']);
		}
	});

	it('au plus une fois : la panne perd le message', () => {
		const { broker, tickets } = setup();
		expect(() => atMostOnce(broker, tickets.issue, crash)).toThrow('panne');
		atMostOnce(broker, tickets.issue); // redémarrage
		expect(tickets.issued).toEqual([]);
	});

	it('au moins une fois : la panne double l’effet', () => {
		const { broker, tickets } = setup();
		expect(() => atLeastOnce(broker, tickets.issue, crash)).toThrow('panne');
		atLeastOnce(broker, tickets.issue); // redémarrage
		expect(tickets.issued).toEqual(['billet order-42', 'billet order-42']);
	});

	it('au moins une fois, avec un effet idempotent : un seul billet', () => {
		const { broker, tickets } = setup();
		expect(() => atLeastOnce(broker, tickets.issueOnce, crash)).toThrow('panne');
		atLeastOnce(broker, tickets.issueOnce); // redémarrage
		expect(tickets.issued).toEqual(['billet order-42']);
	});

	it('le producteur qui renvoie crée un autre message : seul l’identifiant métier le reconnaît', () => {
		const { broker, tickets } = setup();
		const first = broker.receive();
		broker.send('order-42'); // le producteur n'a pas reçu la confirmation
		atLeastOnce(broker, tickets.issueOnce);
		expect(broker.receive()?.id).not.toBe(first?.id);
		atLeastOnce(broker, tickets.issueOnce);
		expect(tickets.issued).toEqual(['billet order-42']);
	});
});
