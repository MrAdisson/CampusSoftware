#!/usr/bin/env node
/**
 * pnpm progress : où en est le site. Génère docs/progress.md depuis le catalogue et les fiches.
 *   node scripts/progress.mjs           écrit le fichier
 *   node scripts/progress.mjs --check   échoue si le fichier n'est pas à jour (CI)
 *
 * Trois états par concept : à écrire, à traduire (et à relire en même temps), terminé.
 * Les listes sont triées par priorité : usage d'abord, puis nombre de fiches qui le citent.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { citedIds } from '../src/lib/refs.mjs';

const root = new URL('..', import.meta.url).pathname;
const docs = join(root, 'src/content/docs');
const out = join(root, '../docs/progress.md');
const USAGE = ['essential', 'common', 'specialized', 'historical'];
const USAGE_FR = { essential: 'essentiel', common: 'courant', specialized: 'spécialisé', historical: 'historique' };

const levels = parse(readFileSync(join(root, 'src/data/catalog.yaml'), 'utf8')).levels;
const items = levels.flatMap((l) =>
	l.families.flatMap((f) =>
		f.items.map((i) => {
			const path = `${l.id}/${f.id}/${i.id}`;
			const file = join(docs, `${path}.mdx`);
			const fr = existsSync(file);
			return { ...i, level: l, family: f, path, fr, en: existsSync(join(docs, 'en', `${path}.mdx`)), text: fr ? readFileSync(file, 'utf8') : '' };
		}),
	),
);

const cited = new Map();
for (const i of items.filter((i) => i.fr)) {
	const [, fm, body] = i.text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
	for (const id of citedIds({ data: parse(fm), body })) if (id !== i.id) cited.set(id, (cited.get(id) ?? 0) + 1);
}
const byPriority = (a, b) =>
	USAGE.indexOf(a.usage) - USAGE.indexOf(b.usage) || (cited.get(b.id) ?? 0) - (cited.get(a.id) ?? 0) || a.path.localeCompare(b.path);

const bar = (n, total) => '█'.repeat(Math.round((n / total) * 20)).padEnd(20, '░');
const pct = (n, total) => `${Math.round((n / total) * 100)} %`;
const written = items.filter((i) => i.fr);
const done = written.filter((i) => i.en);
const toTranslate = written.filter((i) => !i.en).sort(byPriority);
const toWrite = items.filter((i) => !i.fr).sort(byPriority);
const link = (i) => `[${i.title}](../site/src/content/docs/${i.path}.mdx)`;
const groupByUsage = (list, row) =>
	USAGE.filter((u) => list.some((i) => i.usage === u))
		.map((u) => `### ${USAGE_FR[u][0].toUpperCase()}${USAGE_FR[u].slice(1)} (${list.filter((i) => i.usage === u).length})\n\n${list.filter((i) => i.usage === u).map(row).join('\n')}`)
		.join('\n\n');
const n = (i) => `cité par ${cited.get(i.id) ?? 0}`;

const md = `# Où en est le site

<!-- Fichier généré par \`pnpm progress\`. Ne pas modifier à la main. -->

| | | |
|---|---|---|
| **Écrites en français** | ${written.length} / ${items.length} | \`${bar(written.length, items.length)}\` ${pct(written.length, items.length)} |
| **Terminées (FR + EN, relues)** | ${done.length} / ${items.length} | \`${bar(done.length, items.length)}\` ${pct(done.length, items.length)} |

**Ordre du travail** : d'abord écrire les fiches manquantes, directement en français et en anglais ; ensuite reprendre les fiches « à traduire », en relisant chacune avant de la traduire.

## Par niveau

| Niveau | Concepts | À écrire | À traduire et relire | Terminées |
|---|---|---|---|---|
${levels
	.map((l) => {
		const all = items.filter((i) => i.level.id === l.id);
		return `| ${l.num} · ${l.label} | ${all.length} | ${all.filter((i) => !i.fr).length} | ${all.filter((i) => i.fr && !i.en).length} | ${all.filter((i) => i.en).length} |`;
	})
	.join('\n')}

## À traduire et à relire (${toTranslate.length})

Relire **avant** de traduire, avec ces questions :

1. Le premier exemple vient-il de la vraie vie, ou la billetterie est-elle forcée ?
2. Chaque affirmation est-elle encore vraie, et sa source encore en ligne ?
3. Un mot rare est-il expliqué là où on le rencontre, y compris dans l'encadré du haut ?
4. La fiche est-elle plus longue que nécessaire ?
5. Le code est-il testé en CI (\`examples/\` ou \`examples/snippets.json\`) ?

${groupByUsage(toTranslate, (i) => `- [ ] ${link(i)} · ${n(i)}`)}

## À écrire (${toWrite.length})

${groupByUsage(toWrite, (i) => `- [ ] ${i.title} · ${i.level.label} › ${i.family.label} · ${n(i)}`)}

## Terminées (${done.length})

${done.sort((a, b) => a.path.localeCompare(b.path)).map((i) => `- [x] ${link(i)}`).join('\n')}
`;

const summary = `${written.length}/${items.length} écrites, ${done.length} terminées (FR + EN), ${toTranslate.length} à traduire et relire, ${toWrite.length} à écrire.`;
if (process.argv.includes('--check')) {
	if (!existsSync(out) || readFileSync(out, 'utf8') !== md) {
		console.error('docs/progress.md n’est pas à jour : lancer `pnpm progress`.');
		process.exit(1);
	}
	console.log(`À jour. ${summary}`);
} else {
	writeFileSync(out, md);
	console.log(`docs/progress.md écrit. ${summary}`);
}
