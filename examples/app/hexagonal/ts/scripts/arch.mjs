/**
 * Vérifie la règle de dépendance de l'hexagonale (voir .dependency-cruiser.cjs).
 * Garde-fou : si dependency-cruiser n'analyse aucun module (TypeScript incompatible,
 * mauvais chemin…), il conclut « aucune violation ». On refuse ce faux succès.
 */
import { createRequire } from 'node:module';
import { cruise } from 'dependency-cruiser';

const config = createRequire(import.meta.url)('../.dependency-cruiser.cjs');
const { output } = await cruise(['src'], { ruleSet: config, validate: true, ...config.options });
const { totalCruised, violations } = output.summary;

if (totalCruised === 0) {
	console.error('✘ Aucun module analysé : la règle de dépendance n’a PAS été vérifiée.');
	process.exit(1);
}
for (const v of violations) console.error(`✘ ${v.rule.name} : ${v.from} → ${v.to}`);
console.log(`${violations.length === 0 ? '✔' : '✘'} ${totalCruised} modules analysés, ${violations.length} violation(s)`);
process.exit(violations.length === 0 ? 0 : 1);
