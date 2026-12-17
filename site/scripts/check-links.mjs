#!/usr/bin/env node
/**
 * Après le build : chaque lien interne de chaque page générée mène à une page qui existe,
 * et chaque ancre (#…) à un élément de cette page. Échoue sinon.
 *   node scripts/check-links.mjs [dossier]   (par défaut : dist)
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE = '/CampusSoftware';
const dist = resolve(process.argv[2] ?? 'dist');
const walk = (dir) =>
	readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const pages = walk(dist).filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((f) => [f, readFileSync(f, 'utf8')]));
const ids = new Map([...html].map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#(x?)([0-9a-f]+);/gi, (_, x, n) => String.fromCodePoint(parseInt(n, x ? 16 : 10)));

const broken = new Map();
let count = 0;
for (const [file, content] of html) {
	const url = new URL(`http://x${BASE}/${file.slice(dist.length + 1).replace(/index\.html$/, '')}`);
	// href et src des pages, plus la cible des pages de redirection.
	const targets = [...content.matchAll(/<(?:a|link|script|img|search)\s(?:[^>"]|"[^"]*")*?\b(?:href|src|data-src)="([^"]+)"/g)].map((m) => decode(m[1]));
	targets.push(...[...content.matchAll(/http-equiv="refresh" content="\d+;url=([^"]+)"/g)].map((m) => decode(m[1])));
	for (const t of targets) {
		if (/^(data:|mailto:|javascript:)/.test(t)) continue;
		const u = new URL(t, url);
		if (u.host !== 'x') continue;
		count++;
		const fail = (why) => broken.set(`${t} (${why})`, [...(broken.get(`${t} (${why})`) ?? []), url.pathname]);
		if (!u.pathname.startsWith(`${BASE}/`) && u.pathname !== BASE) { fail('hors du site'); continue; }
		const path = decodeURIComponent(u.pathname.slice(BASE.length + 1));
		const target = [join(dist, path, 'index.html'), join(dist, path)].find((p) => existsSync(p) && /\.\w+$/.test(p));
		if (!target) { fail('page absente'); continue; }
		const anchor = decodeURIComponent(u.hash.slice(1));
		if (anchor && ids.has(target) && !ids.get(target).has(anchor)) fail('ancre absente');
	}
}
for (const [what, from] of broken) console.error(`✗ ${what}\n    depuis ${from.slice(0, 3).join(', ')}${from.length > 3 ? ` et ${from.length - 3} autres` : ''}`);
console.log(`${count} liens internes vérifiés dans ${pages.length} pages : ${broken.size ? `${broken.size} cassés` : 'tous bons'}.`);
process.exit(broken.size ? 1 : 0);
