/**
 * Composite · Billetterie : un plan de salle est un arbre (salle → zones → rangs → sièges).
 * Un siège et une zone entière se traitent de la même façon : « combien de places libres ? »
 */

// #region composite
/** Le composant : ce que feuilles et groupes savent tous faire. */
export interface Area {
	capacity(): number;
	available(): number;
}

/** La feuille : un siège. */
export class Seat implements Area {
	constructor(
		readonly label: string,
		public booked = false,
	) {}
	capacity(): number {
		return 1;
	}
	available(): number {
		return this.booked ? 0 : 1;
	}
}

/** Le composite : un groupe qui contient des Area (sièges ou autres groupes). */
export class Section implements Area {
	private readonly children: Area[] = [];
	constructor(readonly name: string) {}

	add(...areas: Area[]): this {
		this.children.push(...areas);
		return this;
	}
	capacity(): number {
		return this.children.reduce((sum, child) => sum + child.capacity(), 0);
	}
	available(): number {
		return this.children.reduce((sum, child) => sum + child.available(), 0);
	}
}
// #endregion composite

// #region client
/** Le client ne distingue pas un siège d'une salle entière. */
export function fillRate(area: Area): string {
	const rate = 1 - area.available() / area.capacity();
	return `${Math.round(rate * 100)} %`;
}
// #endregion client
