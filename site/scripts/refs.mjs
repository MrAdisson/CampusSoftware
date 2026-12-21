#!/usr/bin/env node
/**
 * pnpm refs : ce qu'il reste à relier entre les fiches.
 *
 *   1. Noms de concepts écrits en texte brut → à transformer en <Ref id="…" />
 *   2. Fiches prévues les plus citées → les plus attendues, à écrire en priorité
 *   3. Réciprocité : A cite B (publiée), B ne cite pas A → à vérifier dans B
 *   4. Pseudo-code : lignes trop larges pour la colonne de texte
 *
 * Avec --strict, le script échoue s'il reste des mentions en texte brut ou du pseudo-code
 * trop large (pour la CI).
 * Les liens eux-mêmes n'ont jamais besoin d'être repris à la main : <Ref> et `related`
 * deviennent des liens tout seuls à la publication de la fiche cible.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { citedIds, memoText, plainMentions, refsInBody, refsInMemo } from '../src/lib/refs.mjs';

const root = new URL('..', import.meta.url).pathname;
const docsDir = join(root, 'src/content/docs');
const strict = process.argv.includes('--strict');

const concepts = parse(readFileSync(join(root, 'src/data/catalog.yaml'), 'utf8')).levels.flatMap((l) =>
	l.families.flatMap((f) => f.items.map((i) => ({ ...i, key: `${l.id}/${f.id}/${i.id}` }))),
);
const byId = new Map(concepts.map((c) => [c.id, c]));

const walk = (dir) =>
	readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
		e.isDirectory() ? walk(join(dir, e.name)) : /\.mdx?$/.test(e.name) ? [join(dir, e.name)] : [],
	);

// Une fiche = un fichier docs/[en/]<level>/<family>/<id>.mdx présent dans le catalogue.
const all = walk(docsDir)
	.map((file) => {
		const path = relative(docsDir, file).replace(/\.mdx?$/, '');
		const key = path.replace(/^en\//, '');
		const concept = concepts.find((c) => c.key === key);
		if (!concept) return null;
		const [, fm = '', body = ''] = readFileSync(file, 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
		const data = parse(fm) ?? {};
		return { concept, english: key !== path, file: relative(root, file), data, body };
	})
	.filter(Boolean);
// Les liens se comptent sur le français ; les mentions en texte brut se cherchent partout.
const fiches = all.filter((f) => !f.english);
const published = new Set(fiches.map((f) => f.concept.id));

const bold = (s) => `\x1b[1m${s}\x1b[0m`;
const dim = (s) => `\x1b[2m${s}\x1b[0m`;

// 1. Mentions en texte brut
console.log(bold('\n1. Concepts cités en texte brut (à remplacer par <Ref id="…" />)'));
let plain = 0;
for (const f of all) {
	// Chaque zone se lit seule : un lien dans « Pour aller plus loin » ne dispense pas les autres.
	const memo = memoText(f.data);
	const unlinked = (text, linked) => plainMentions(text, f.english ? concepts.map((c) => ({ ...c, fr: undefined })) : concepts, f.concept.id, { english: f.english, aka: f.data.aka }).filter((m) => !linked.includes(m.id));
	const inMemo = unlinked(memo, refsInMemo(memo));
	const inBody = unlinked(f.body, refsInBody(f.body));
	if (inMemo.length + inBody.length === 0) continue;
	plain += inMemo.length + inBody.length;
	console.log(`   ${f.file}`);
	for (const m of inMemo) console.log(`     encadrés : « ${m.name} » → [[${m.id}]]`);
	for (const m of inBody) console.log(`     texte    : « ${m.name} » → <Ref id="${m.id}" />`);
}
if (plain === 0) console.log(dim('   rien à signaler'));

// 2. Fiches prévues les plus attendues
console.log(bold('\n2. Fiches prévues les plus citées (à écrire en priorité)'));
const wanted = new Map();
for (const f of fiches)
	for (const id of citedIds(f))
		if (!published.has(id)) wanted.set(id, [...(wanted.get(id) ?? []), f.concept.id]);
const ranking = [...wanted].sort((a, b) => b[1].length - a[1].length);
for (const [id, by] of ranking)
	console.log(`   ${String(by.length).padStart(2)} × ${byId.get(id)?.title ?? id} ${dim(`(${id}) ← ${by.join(', ')}`)}`);
if (ranking.length === 0) console.log(dim('   rien à signaler'));

// 3. Réciprocité
console.log(bold('\n3. Réciprocité (la fiche citée pourrait citer en retour)'));
let recip = 0;
const citesOf = new Map(fiches.map((f) => [f.concept.id, new Set(citedIds(f))]));
for (const f of fiches)
	for (const id of citesOf.get(f.concept.id))
		if (published.has(id) && !citesOf.get(id).has(f.concept.id)) {
			recip++;
			console.log(`   ${byId.get(id).title} ne cite pas ${f.concept.title} ${dim('(lien retour affiché automatiquement en attendant)')}`);
		}
if (recip === 0) console.log(dim('   rien à signaler'));

// 4. Pseudo-code trop large : au-delà, la ligne passe à la ligne et l'alignement casse.
const PSEUDO_MAX = 70;
console.log(bold(`\n4. Lignes de pseudo-code de plus de ${PSEUDO_MAX} caractères`));
let wide = 0;
for (const f of walk(docsDir)) {
	const text = readFileSync(f, 'utf8');
	for (const block of text.matchAll(/<div class="pseudo">[\s\S]*?```(?:text|pseudo)\n([\s\S]*?)```/g))
		for (const line of block[1].split('\n'))
			if ([...line].length > PSEUDO_MAX) {
				wide++;
				console.log(`   ${relative(root, f)} (${[...line].length}) ${dim(line.trim())}`);
			}
}
if (wide === 0) console.log(dim('   rien à signaler'));

console.log(dim(`\n${fiches.length} fiches publiées sur ${concepts.length} concepts.\n`));
if (strict && (plain > 0 || wide > 0)) process.exit(1);
