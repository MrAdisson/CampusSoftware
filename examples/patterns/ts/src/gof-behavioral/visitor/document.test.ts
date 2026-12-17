import { describe, expect, it } from 'vitest';
import { Heading, HtmlVisitor, Image, type Node, Paragraph, toHtml, visitAll, WordCountVisitor, wordCount } from './document';

const doc = [new Heading(1, 'Bienvenue'), new Paragraph('Un court texte de cinq mots.'), new Image('logo.png', 'Logo')];

describe('Visitor : un document en arbre', () => {
	it('deux opérations, sans toucher aux classes des nœuds', () => {
		expect(visitAll(doc, new HtmlVisitor()).join('')).toBe(
			'<h1>Bienvenue</h1><p>Un court texte de cinq mots.</p><img src="logo.png" alt="Logo">',
		);
		expect(visitAll(doc, new WordCountVisitor()).reduce((a, b) => a + b)).toBe(7);
	});

	it('forme moderne : union discriminée et switch exhaustif', () => {
		const nodes: Node[] = [
			{ type: 'heading', level: 2, text: 'Plan' },
			{ type: 'image', src: 'a.png', alt: 'A' },
		];
		expect(nodes.map(toHtml)).toEqual(['<h2>Plan</h2>', '<img src="a.png" alt="A">']);
		expect(nodes.map(wordCount)).toEqual([1, 0]);
	});

	it('un type oublié ne compile pas', () => {
		// @ts-expect-error : 'video' n'est pas un nœud connu, le switch ne le couvre pas
		const video: Node = { type: 'video', src: 'v.mp4' };
		expect(() => toHtml(video)).toThrow('Type de nœud inconnu');
	});
});
