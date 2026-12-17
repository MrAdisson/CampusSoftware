// Généré depuis la fiche patterns/ddd/aggregate (bloc « purchase-order.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type OrderLine = { productId: string; quantity: number; unitPriceCents: number };

const totalOf = (lines: readonly OrderLine[]) =>
  lines.reduce((sum, l) => sum + l.quantity * l.unitPriceCents, 0);

export class PurchaseOrder {
  private constructor(
    readonly id: string,
    readonly limitCents: number,
    private lines: readonly OrderLine[],
  ) {}

  static open(id: string, limitCents: number): PurchaseOrder {
    return new PurchaseOrder(id, limitCents, []);
  }

  get lineItems(): readonly OrderLine[] { return this.lines; }
  get totalCents(): number { return totalOf(this.lines); }

  addLine(productId: string, quantity: number, unitPriceCents: number): void {
    this.apply([...this.lines, { productId, quantity, unitPriceCents }]);
  }

  changeQuantity(productId: string, quantity: number): void {
    this.apply(this.lines.map((l) => (l.productId === productId ? { ...l, quantity } : l)));
  }

  // Toute modification passe ici : l'invariant est vérifié avant d'être appliqué
  private apply(next: readonly OrderLine[]): void {
    if (next.some((l) => l.quantity <= 0)) throw new RangeError("quantité invalide");
    if (totalOf(next) > this.limitCents) {
      throw new RangeError(`plafond dépassé : ${totalOf(next)} > ${this.limitCents}`);
    }
    this.lines = next;
  }
}
