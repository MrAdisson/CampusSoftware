// Généré depuis la fiche app/styles/unidirectional-data-flow (bloc « cart-reducer.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type CartItem = { sku: string; name: string; priceCents: number; quantity: number };
export type CartState = { items: CartItem[] };

export type CartAction =
  | { type: 'added'; item: Omit<CartItem, 'quantity'> }
  | { type: 'quantityChanged'; sku: string; quantity: number }
  | { type: 'removed'; sku: string };

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'added': {
      const found = state.items.some((i) => i.sku === action.item.sku);
      return found
        ? { items: state.items.map((i) => (i.sku === action.item.sku ? { ...i, quantity: i.quantity + 1 } : i)) }
        : { items: [...state.items, { ...action.item, quantity: 1 }] };
    }
    case 'quantityChanged':
      return { items: state.items.map((i) => (i.sku === action.sku ? { ...i, quantity: action.quantity } : i)) };
    case 'removed':
      return { items: state.items.filter((i) => i.sku !== action.sku) };
  }
}

export const totalCents = (state: CartState) =>
  state.items.reduce((sum, i) => sum + i.priceCents * i.quantity, 0);
