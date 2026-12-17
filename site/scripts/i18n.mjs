#!/usr/bin/env node
/**
 * pnpm i18n : l'état des traductions, et ce qui a divergé entre le français et l'anglais.
 *
 *   node scripts/i18n.mjs            rapport
 *   node scripts/i18n.mjs --strict   échoue si une traduction est périmée ou incomplète (CI)
 *   node scripts/i18n.mjs --stamp [chemin…]
 *       déclare à jour les traductions données (toutes, sinon) : à lancer APRÈS avoir relu
 *       la traduction face à la version française
 *
 * Pour chaque page anglaise :
 *   1. son empreinte `translationOf` est celle de la page française actuelle ;
 *   2. même plan : nombre de titres, de schémas, de tableaux, de signaux, de notes… ;
 *   3. même code que le français, commentaires et textes entre guillemets mis à part. Le code
 *      français est testé (examples/snippets.json) : l'anglais l'est donc aussi.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parse } from 'yaml';

const root = new URL('..', import.meta.url).pathname;
const docs = join(root, 'src/content/docs');
const args = process.argv.slice(2);
const strict = args.includes('--strict');
const stamp = args.includes('--stamp');
const only = args.filter((a) => !a.startsWith('--'));

const walk = (dir) =>
	existsSync(dir)
		? readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : /\.mdx$/.test(e.name) ? [join(dir, e.name)] : []))
		: [];
const split = (text) => {
	const [, fm, body] = text.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/) ?? [];
	return { data: parse(fm ?? '') ?? {}, body: body ?? '' };
};
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12);

/** Les blocs de code : [{ lang, title, code }]. */
const blocks = (body) =>
	[...body.matchAll(/^```([\w-]*)([^\n]*)\n([\s\S]*?)^```/gm)].map(([, lang, meta, code]) => ({ lang, title: meta.match(/title="([^"]+)"/)?.[1] ?? '', code }));

/** Langages sans code à comparer : leur contenu est du texte, il se traduit. */
const PROSE = new Set(['mermaid', 'pseudo', 'text', 'md', '']);

/** Le code sans ses commentaires, ses textes entre guillemets ni ses espaces. */
function skeleton(code, lang) {
	const hashComments = ['python', 'toml', 'ini', 'yaml', 'sh', 'bash'].includes(lang);
	const quotes = lang === 'rust' ? ['"'] : lang === 'java' ? ['"""', '"', "'"] : lang === 'python' ? ['"""', "'''", '"', "'"] : ['"', "'", '`'];
	let out = '';
	for (let i = 0; i < code.length; ) {
		const at = (s) => code.startsWith(s, i);
		if ((hashComments && at('#')) || (!hashComments && at('//')) || (lang === 'sql' && at('--'))) {
			while (i < code.length && code[i] !== '\n') i++;
		} else if (!hashComments && at('/*')) {
			const end = code.indexOf('*/', i + 2);
			i = end < 0 ? code.length : end + 2;
		} else {
			const q = quotes.find(at);
			if (!q) {
				out += code[i++];
				continue;
			}
			i += q.length;
			while (i < code.length && !code.startsWith(q, i)) i += code[i] === '\\' ? 2 : 1;
			i += q.length;
			out += '""';
		}
	}
	return out.replace(/\s+/g, '').replace(/,([)\]}])/g, '$1');
}

const count = (body, re) => (body.replace(/^```[\s\S]*?^```/gm, '').match(re) ?? []).length;
const shape = ({ data, body }) => ({
	'titres ##': count(body, /^## /gm),
	'titres ###': count(body, /^### /gm),
	'lignes de tableau': count(body, /^\|/gm),
	'puces': count(body, /^\s*(?:-|\d+\.) /gm),
	'composants': count(body, /<(?:Tradeoffs|CodeTabs|Snippet|TabItem|LevelMap|LevelsTable|FileTree|Home|Acronyms)\b/g),
	signals: data.signals?.length ?? 0,
	useWhen: data.useWhen?.length ?? 0,
	avoidWhen: data.avoidWhen?.length ?? 0,
	seenIn: data.seenIn?.length ?? 0,
});

const problems = [];
let stamped = 0;
const pages = walk(join(docs, 'en'));
for (const file of pages) {
	const path = relative(join(docs, 'en'), file);
	const frFile = join(docs, path);
	const bad = (why) => problems.push(`en/${path} : ${why}`);
	if (!existsSync(frFile)) {
		bad('pas de page française correspondante');
		continue;
	}
	const frText = readFileSync(frFile, 'utf8');
	let enText = readFileSync(file, 'utf8');
	const fr = split(frText);
	const en = split(enText);

	const now = hash(frText);
	if (stamp && (only.length === 0 || only.some((o) => path.startsWith(o.replace(/^en\//, ''))))) {
		const line = `translationOf: ${JSON.stringify(now)}`;
		const next = /^translationOf: .*$/m.test(enText) ? enText.replace(/^translationOf: .*$/m, line) : enText.replace(/\n---\n/, `\n${line}\n---\n`);
		if (next !== enText) {
			writeFileSync(file, next);
			stamped++;
		}
	} else if (en.data.translationOf !== now) bad(en.data.translationOf ? 'le français a changé depuis la traduction' : 'jamais déclarée à jour (--stamp)');

	const [a, b] = [shape(fr), shape(en)];
	for (const k of Object.keys(a)) if (a[k] !== b[k] && path !== 'introduction.mdx') bad(`${k} : ${a[k]} en français, ${b[k]} en anglais`);
	for (const k of ['sources', 'related', 'contexts', 'tradeoffs', 'code']) if (en.data[k]) bad(`« ${k} » est repris de la fiche française : à retirer`);
	const ids = (fr.data.related ?? []).filter((r) => r.note).map((r) => r.id);
	const notes = Object.keys(en.data.notes ?? {});
	for (const id of ids) if (!notes.includes(id)) bad(`note manquante pour « ${id} »`);
	for (const id of notes) if (!ids.includes(id)) bad(`note en trop : « ${id} »`);

	const [fb, eb] = [blocks(fr.body), blocks(en.body)];
	if (fb.length !== eb.length) bad(`${fb.length} blocs de code en français, ${eb.length} en anglais`);
	else
		fb.forEach((f, i) => {
			const e = eb[i];
			if (f.lang !== e.lang) bad(`bloc ${i + 1} : ${f.lang} en français, ${e.lang} en anglais`);
			else if (!PROSE.has(f.lang) && skeleton(f.code, f.lang) !== skeleton(e.code, e.lang)) bad(`bloc ${i + 1} (${f.title || f.lang}) : le code diffère du français`);
		});
}

// Les sigles : les deux listes expliquent les mêmes.
const keys = (f) => Object.keys(parse(readFileSync(join(root, 'src/data', f), 'utf8')));
const [kfr, ken] = [keys('acronyms.yaml'), keys('acronyms.en.yaml')];
for (const k of kfr) if (!ken.includes(k)) problems.push(`acronyms.en.yaml : « ${k} » manque`);
for (const k of ken) if (!kfr.includes(k)) problems.push(`acronyms.yaml : « ${k} » manque`);

const french = walk(docs).filter((f) => !relative(docs, f).startsWith('en/'));
if (stamp) console.log(`${stamped} traduction(s) déclarée(s) à jour.`);
for (const p of problems) console.log(`✗ ${p}`);
console.log(`${pages.length} pages traduites sur ${french.length}. ${problems.length ? `${problems.length} problème(s).` : 'Tout est à jour.'}`);
process.exit(strict && problems.length ? 1 : 0);
