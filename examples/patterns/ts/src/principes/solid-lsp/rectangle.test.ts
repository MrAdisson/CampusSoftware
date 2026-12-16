import { describe, expect, it } from 'vitest';
import { FixedRectangle, FixedSquare, Rectangle, Square } from './rectangle';

function stretch(shape: Rectangle): number {
	shape.setWidth(5);
	shape.setHeight(4);
	return shape.area();
}

const stretchFixed = (shape: FixedRectangle) => shape.withWidth(5).withHeight(4).area();

describe('Carré et rectangle', () => {
	it('modifiables : le carré surprend l’appelant', () => {
		expect(stretch(new Rectangle(1, 1))).toBe(20);
		expect(stretch(new Square(1))).toBe(16);
	});

	it('immuables : le carré remplace le rectangle sans surprise', () => {
		expect(stretchFixed(new FixedRectangle(1, 1))).toBe(20);
		expect(stretchFixed(new FixedSquare(1))).toBe(20);
	});
});
