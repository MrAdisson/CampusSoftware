import { describe, expect, it } from 'vitest';
import { GlobalMetrics, MetricsRegistry, SalesService, sellWithGlobal } from './metrics';

describe('Singleton : registre de métriques', () => {
	it('la forme GoF renvoie toujours la même instance', () => {
		expect(GlobalMetrics.get()).toBe(GlobalMetrics.get());
	});

	it("l'état global fuit d'un test à l'autre", () => {
		sellWithGlobal('jazz', 2);
		sellWithGlobal('jazz', 3);
		// Ce test dépend de tous ceux qui ont touché au singleton avant lui :
		// on ne peut affirmer qu'un minimum, pas une valeur exacte.
		expect(GlobalMetrics.get().value('sold.jazz')).toBeGreaterThanOrEqual(5);
	});

	it('avec injection, chaque test a son instance', () => {
		const metrics = new MetricsRegistry();
		new SalesService(metrics).sell('jazz', 2);
		expect(metrics.value('sold.jazz')).toBe(2);
	});

	it("l'instance unique est partagée par ceux qui la reçoivent", () => {
		const metrics = new MetricsRegistry();
		const web = new SalesService(metrics);
		const box = new SalesService(metrics);
		web.sell('rock', 1);
		box.sell('rock', 4);
		expect(metrics.value('sold.rock')).toBe(5);
	});
});
