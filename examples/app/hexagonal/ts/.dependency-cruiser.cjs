/**
 * Tests d'architecture : la règle de dépendance de l'hexagonale, vérifiée à chaque CI.
 * Les flèches vont toujours de l'extérieur vers l'intérieur :
 *   adapters → application → domain
 */
module.exports = {
	forbidden: [
		{
			name: 'domain-is-pure',
			comment: 'Le domaine ne dépend de rien : ni application, ni adaptateurs, ni Node.',
			severity: 'error',
			from: { path: '^src/domain' },
			to: { path: ['^src/application', '^src/adapters', '^src/main'] },
		},
		{
			name: 'domain-no-node',
			severity: 'error',
			from: { path: '^src/domain' },
			to: { dependencyTypes: ['core', 'npm'] },
		},
		{
			name: 'application-ignores-adapters',
			comment: "L'application ne connaît que les ports, jamais leurs implémentations.",
			severity: 'error',
			from: { path: '^src/application' },
			to: { path: ['^src/adapters', '^src/main'] },
		},
		{
			name: 'adapters-do-not-talk',
			comment: 'Un adaptateur entrant ne parle pas directement à un adaptateur sortant.',
			severity: 'error',
			from: { path: '^src/adapters/in' },
			to: { path: '^src/adapters/out' },
		},
	],
	options: { tsPreCompilationDeps: true, tsConfig: { fileName: 'tsconfig.json' } },
};
