/**
 * Singleton · Billetterie : un registre de métriques (billets vendus par événement).
 * Il en faut une seule instance dans l'application. Trois façons de l'obtenir,
 * de la plus couplée à la plus testable.
 */

// #region classic
/** La forme GoF : constructeur privé, instance unique, accès global. */
export class GlobalMetrics {
	private static instance: GlobalMetrics | undefined;
	private readonly counts = new Map<string, number>();

	private constructor() {}

	static get(): GlobalMetrics {
		GlobalMetrics.instance ??= new GlobalMetrics();
		return GlobalMetrics.instance;
	}

	increment(name: string, by = 1): void {
		this.counts.set(name, (this.counts.get(name) ?? 0) + by);
	}
	value(name: string): number {
		return this.counts.get(name) ?? 0;
	}
}

/** Le code métier va chercher l'instance lui-même : la dépendance est cachée. */
export function sellWithGlobal(eventId: string, quantity: number): void {
	GlobalMetrics.get().increment(`sold.${eventId}`, quantity);
}
// #endregion classic

// #region injected
/** Une classe ordinaire : rien n'empêche d'en créer plusieurs (les tests en profitent). */
export class MetricsRegistry {
	private readonly counts = new Map<string, number>();
	increment(name: string, by = 1): void {
		this.counts.set(name, (this.counts.get(name) ?? 0) + by);
	}
	value(name: string): number {
		return this.counts.get(name) ?? 0;
	}
}

/** La dépendance est visible dans le constructeur. */
export class SalesService {
	constructor(private readonly metrics: MetricsRegistry) {}
	sell(eventId: string, quantity: number): void {
		this.metrics.increment(`sold.${eventId}`, quantity);
	}
}

// L'unicité est une décision d'assemblage, prise une fois dans la racine de composition :
//   const metrics = new MetricsRegistry();
//   const sales = new SalesService(metrics);
//   const dashboard = new Dashboard(metrics);   // la même instance, partagée
// #endregion injected

// #region module
/** Variante JS/TS : un module n'est évalué qu'une fois, son export est donc unique. */
export const metrics = new MetricsRegistry();
// #endregion module
