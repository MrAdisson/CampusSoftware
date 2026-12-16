/** Le carré et le rectangle : un problème seulement si l'objet est modifiable. */

// #region mutable
export class Rectangle {
	constructor(
		protected width: number,
		protected height: number,
	) {}
	/** Contrat : change la largeur, et seulement elle. */
	setWidth(width: number): void {
		this.width = width;
	}
	setHeight(height: number): void {
		this.height = height;
	}
	area(): number {
		return this.width * this.height;
	}
}

export class Square extends Rectangle {
	constructor(side: number) {
		super(side, side);
	}
	override setWidth(side: number): void {
		this.width = this.height = side; // reste un carré, mais trahit le contrat
	}
	override setHeight(side: number): void {
		this.width = this.height = side;
	}
}
// #endregion mutable

// #region immutable
export class FixedRectangle {
	constructor(
		readonly width: number,
		readonly height: number,
	) {}
	withWidth(width: number): FixedRectangle {
		return new FixedRectangle(width, this.height);
	}
	withHeight(height: number): FixedRectangle {
		return new FixedRectangle(this.width, height);
	}
	area(): number {
		return this.width * this.height;
	}
}

/** Rien à redéfinir : élargir un carré donne un rectangle. */
export class FixedSquare extends FixedRectangle {
	constructor(side: number) {
		super(side, side);
	}
}
// #endregion immutable
