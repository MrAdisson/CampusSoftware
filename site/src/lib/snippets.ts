/**
 * Extraction des extraits de code depuis examples/ (technical.md §3.4).
 * Un extrait n'est jamais copié dans une fiche : il est lu au build depuis le code
 * testé. Région absente ou fichier introuvable = build en échec.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const EXAMPLES_DIR = process.env.EXAMPLES_DIR ?? resolve(process.cwd(), '..', 'examples');

export const LANGS = {
	ts: { label: 'TypeScript', ec: 'ts' },
	java: { label: 'Java', ec: 'java' },
	python: { label: 'Python', ec: 'python' },
	rust: { label: 'Rust', ec: 'rust' },
} as const;
export type Lang = keyof typeof LANGS;

const marker = /^\s*(?:\/\/|#)\s*#(end)?region\b\s*(\S*)/;

function dedent(lines: string[]): string {
	const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^\s*/)![0].length);
	const min = indents.length ? Math.min(...indents) : 0;
	return lines.map((l) => l.slice(min)).join('\n').replace(/^\n+|\n+$/g, '');
}

/** Retourne le contenu de la région `region` du fichier (chemin relatif à examples/). */
export function readRegion(file: string, region?: string): string {
	return regionInfo(file, region).code;
}

/** Le dépôt public : chaque extrait renvoie au fichier complet, à la bonne ligne. */
const REPO = 'https://github.com/MrAdisson/CampusSoftware/blob/main/examples/';

/** Le contenu d'une région, et le lien vers ses lignes dans le dépôt. */
export function regionInfo(file: string, region?: string): { code: string; url: string } {
	const path = resolve(EXAMPLES_DIR, file);
	let text: string;
	try {
		text = readFileSync(path, 'utf8');
	} catch {
		throw new Error(`Extrait introuvable : examples/${file}`);
	}
	const lines = text.split('\n');
	if (!region) return { code: dedent(lines.filter((l) => !marker.test(l))), url: REPO + file };

	const start = lines.findIndex((l) => {
		const m = l.match(marker);
		return m && !m[1] && m[2] === region;
	});
	if (start < 0) throw new Error(`Région « ${region} » absente de examples/${file}`);
	const end = lines.findIndex((l, i) => {
		const m = l.match(marker);
		return i > start && m && m[1] && m[2] === region;
	});
	if (end < 0) throw new Error(`Région « ${region} » non fermée dans examples/${file}`);
	return { code: dedent(lines.slice(start + 1, end).filter((l) => !marker.test(l))), url: `${REPO}${file}#L${start + 2}-L${end}` };
}

/** Nom de fichier à afficher pour une partie d'un exemple : `payout` → payout.ts, Payout.java… */
export function partFileName(name: string, lang: Lang): string {
	const ext = { ts: 'ts', java: 'java', python: 'py', rust: 'rs' }[lang];
	const base = lang === 'java' ? name.replace(/(^|[-_])(\w)/g, (_, __, c: string) => c.toUpperCase()) : lang === 'ts' ? name.replace(/_/g, '-') : name.replace(/-/g, '_');
	return `${base}.${ext}`;
}
