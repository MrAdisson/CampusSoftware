// Généré depuis la fiche patterns/modern/result-type (bloc « gift-card.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });
const err = <E>(error: E): Result<never, E> => ({ ok: false, error });

// montants en centimes, dates au format AAAA-MM-JJ
export type GiftCard = { code: string; balance: number; expiresOn: string };

export type GiftCardError =
  | { kind: "unknown-code" }
  | { kind: "expired"; on: string }
  | { kind: "insufficient-balance"; missing: number };

function find(cards: GiftCard[], code: string): Result<GiftCard, GiftCardError> {
  const card = cards.find((c) => c.code === code);
  return card ? ok(card) : err({ kind: "unknown-code" });
}

function checkDate(card: GiftCard, today: string): Result<GiftCard, GiftCardError> {
  return today <= card.expiresOn ? ok(card) : err({ kind: "expired", on: card.expiresOn });
}

export function pay(
  cards: GiftCard[],
  code: string,
  amount: number,
  today: string,
): Result<number, GiftCardError> {
  const found = find(cards, code);
  if (!found.ok) return found;
  const valid = checkDate(found.value, today);
  if (!valid.ok) return valid;
  const { balance } = valid.value;
  return balance >= amount
    ? ok(balance - amount)
    : err({ kind: "insufficient-balance", missing: amount - balance });
}
