/**
 * Visitor · un document en arbre (titre, paragraphe, image), comme ceux de remark ou d'un
 * éditeur de texte riche. On lui ajoute des opérations (HTML, comptage de mots…) sans
 * modifier les classes des nœuds.
 */

// #region elements
/** Une méthode par type de nœud. R : ce que l'opération renvoie. */
export interface NodeVisitor<R> {
	visitHeading(node: Heading): R;
	visitParagraph(node: Paragraph): R;
	visitImage(node: Image): R;
}

export interface DocNode {
	accept<R>(visitor: NodeVisitor<R>): R;
}

export class Heading implements DocNode {
	constructor(
		readonly level: number,
		readonly text: string,
	) {}
	accept<R>(visitor: NodeVisitor<R>): R {
		return visitor.visitHeading(this); // « je suis un titre »
	}
}

export class Paragraph implements DocNode {
	constructor(readonly text: string) {}
	accept<R>(visitor: NodeVisitor<R>): R {
		return visitor.visitParagraph(this);
	}
}

export class Image implements DocNode {
	constructor(
		readonly src: string,
		readonly alt: string,
	) {}
	accept<R>(visitor: NodeVisitor<R>): R {
		return visitor.visitImage(this);
	}
}
// #endregion elements

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

// #region visitors
/** Une opération = un visiteur. Les classes de nœuds ne changent pas. */
export class HtmlVisitor implements NodeVisitor<string> {
	visitHeading(node: Heading) {
		return `<h${node.level}>${node.text}</h${node.level}>`;
	}
	visitParagraph(node: Paragraph) {
		return `<p>${node.text}</p>`;
	}
	visitImage(node: Image) {
		return `<img src="${node.src}" alt="${node.alt}">`;
	}
}

export class WordCountVisitor implements NodeVisitor<number> {
	visitHeading(node: Heading) {
		return words(node.text);
	}
	visitParagraph(node: Paragraph) {
		return words(node.text);
	}
	visitImage() {
		return 0; // le texte alternatif ne compte pas
	}
}

/** Le parcours ne connaît ni les types de nœuds, ni l'opération. */
export function visitAll<R>(doc: DocNode[], visitor: NodeVisitor<R>): R[] {
	return doc.map((node) => node.accept(visitor));
}
// #endregion visitors

// #region modern
/** Les nœuds sont de simples données : pas de classe, pas de `accept`. */
export type Node =
	| { type: 'heading'; level: number; text: string }
	| { type: 'paragraph'; text: string }
	| { type: 'image'; src: string; alt: string };

/** Une opération = une fonction. */
export function toHtml(node: Node): string {
	switch (node.type) {
		case 'heading':
			return `<h${node.level}>${node.text}</h${node.level}>`;
		case 'paragraph':
			return `<p>${node.text}</p>`;
		case 'image':
			return `<img src="${node.src}" alt="${node.alt}">`;
		default:
			return unreachable(node); // erreur de compilation si un type est oublié
	}
}

export function wordCount(node: Node): number {
	switch (node.type) {
		case 'heading':
		case 'paragraph':
			return words(node.text);
		case 'image':
			return 0;
		default:
			return unreachable(node);
	}
}

/** N'accepte que `never` : il ne doit donc plus rester aucun cas possible. */
export function unreachable(value: never): never {
	throw new Error(`Type de nœud inconnu : ${JSON.stringify(value)}`);
}
// #endregion modern
