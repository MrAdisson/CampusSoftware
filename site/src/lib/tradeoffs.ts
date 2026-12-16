/** Libellés communs des grilles de compromis : 5 = très bon pour ce critère. */
export const TRADEOFF_LABEL: Record<string, string> = {
	// Code
	flexibility: 'Flexibilité / extensibilité',
	simplicity: 'Simplicité',
	testability: 'Testabilité',
	readability: 'Lisibilité',
	performance: 'Performance',
	// Application et système
	evolvability: 'Évolutivité du domaine',
	deployability: 'Déployabilité indépendante',
	scalability: 'Scalabilité fine',
	fault_isolation: 'Isolation des pannes',
	operational_simplicity: 'Simplicité opérationnelle',
	cost: 'Coût d’exploitation (5 = peu cher)',
	data_consistency: 'Cohérence des données',
	team_autonomy: 'Autonomie des équipes',
	onboarding: 'Prise en main',
	framework_independence: 'Indépendance au framework',
	boilerplate: 'Peu de code de structure',
};
