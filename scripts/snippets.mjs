#!/usr/bin/env node
// Extrait les blocs de code des fiches vers les projets d'exemples, où ils sont compilés et testés.
//
//   node scripts/snippets.mjs          écrit les fichiers générés
//   node scripts/snippets.mjs --check  échoue si une fiche a changé sans que ses fichiers soient régénérés
//   node scripts/snippets.mjs --adopt  recopie dans les fiches le code généré, après passage d'un
//                                      formateur (ruff format, cargo fmt) : la fiche montre le code formaté
//
// Le manifeste examples/snippets.json liste, pour chaque bloc testé : la fiche, le langage,
// le titre du bloc (title="…"), le fichier cible et, au besoin, des lignes à placer avant
// (package, imports) que la fiche omet pour rester lisible.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const docs = join(root, 'site/src/content/docs');
const examples = join(root, 'examples/patterns');
const manifest = JSON.parse(readFileSync(join(root, 'examples/snippets.json'), 'utf8'));
const check = process.argv.includes('--check');
const adopt = process.argv.includes('--adopt');

const COMMENT = { ts: '//', java: '//', rust: '//', python: '#', kotlin: '//', sql: '--' };
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function extract(fiche, lang, title, nth = 0) {
	const text = readFileSync(join(docs, `${fiche}.mdx`), 'utf8');
	const fence = new RegExp('^```' + escape(lang) + ' title="' + escape(title) + '"\\n([\\s\\S]*?)^```', 'gm');
	const blocks = [...text.matchAll(fence)].map((m) => m[1]);
	if (!blocks[nth]) throw new Error(`${fiche} : bloc ${lang} « ${title} » n° ${nth} introuvable`);
	return blocks[nth];
}

// En Python, les imports ajoutés vont après ceux du bloc (ordre attendu par ruff/isort) ;
// ailleurs (package, imports Java, use Rust), en tête.
function withPrepend(lang, body, prepend) {
	if (!prepend) return body;
	if (lang !== 'python') return `${prepend.trimEnd()}\n\n${body}`;
	const lines = body.split('\n');
	let last = -1;
	for (let i = 0; i < lines.length; i++) {
		if (/^(import|from) /.test(lines[i])) last = i;
		else if (lines[i].trim() !== '' && !lines[i].startsWith('#')) break;
	}
	if (last === -1) return `${prepend.trimEnd()}\n\n\n${body}`;
	lines.splice(last + 1, 0, '', prepend.trimEnd());
	return lines.join('\n');
}

// Inverse de withPrepend : retire l'en-tête et les lignes ajoutées pour retrouver le bloc de la fiche.
function toFicheBody(lang, generated, prepend) {
	let body = generated.split('\n').slice(2).join('\n');
	if (!prepend) return body;
	const p = prepend.trimEnd();
	if (lang !== 'python' && body.startsWith(`${p}\n\n`)) return body.slice(p.length + 2);
	if (body.includes(`\n\n${p}\n`)) return body.replace(`\n\n${p}\n`, '\n');
	if (body.startsWith(`${p}\n\n\n`)) return body.slice(p.length + 3);
	throw new Error(`impossible de retirer les lignes ajoutées de ${p}`);
}

if (adopt) {
	for (const s of manifest.snippets) {
		const target = join(examples, s.to);
		const body = toFicheBody(s.lang, readFileSync(target, 'utf8'), s.prepend);
		const file = join(docs, `${s.fiche}.mdx`);
		const text = readFileSync(file, 'utf8');
		const fence = new RegExp('^```' + escape(s.lang) + ' title="' + escape(s.title) + '"\\n([\\s\\S]*?)^```', 'gm');
		const match = [...text.matchAll(fence)][s.nth ?? 0];
		const start = match.index + match[0].indexOf('\n') + 1;
		const end = start + match[1].length;
		if (text.slice(start, end) === body) continue;
		writeFileSync(file, text.slice(0, start) + body + text.slice(end));
		console.log(`fiche mise à jour : ${s.fiche} (« ${s.title} »)`);
	}
	process.exit(0);
}

const stale = [];
for (const s of manifest.snippets) {
	const c = COMMENT[s.lang];
	if (!c) throw new Error(`Langage sans commentaire connu : « ${s.lang} » (${s.fiche}, ${s.title})`);
	const header = `${c} Généré depuis la fiche ${s.fiche} (bloc « ${s.title} »).\n${c} Ne pas modifier ici : corriger la fiche, puis lancer \`pnpm snippets\`.\n`;
	const body = extract(s.fiche, s.lang, s.title, s.nth);
	const content = header + withPrepend(s.lang, body, s.prepend);
	const target = join(examples, s.to);
	const current = existsSync(target) ? readFileSync(target, 'utf8') : null;
	if (current === content) continue;
	if (check) {
		stale.push(s.to);
	} else {
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, content);
		console.log(`écrit ${s.to}`);
	}
}

if (stale.length) {
	console.error(`Code des fiches et projets d'exemples désynchronisés (lancer \`pnpm snippets\`) :\n  ${stale.join('\n  ')}`);
	process.exit(1);
}
if (check) console.log(`${manifest.snippets.length} blocs à jour.`);
