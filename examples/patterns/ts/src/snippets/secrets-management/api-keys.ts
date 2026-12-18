// Généré depuis la fiche system/security/secrets-management (bloc « api-keys.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { createHash, timingSafeEqual } from "node:crypto";

/** On ne garde que l'empreinte : une fuite de cette liste ne donne pas les clés. */
export type StoredKey = { sha256: string; expiresAt?: Date };

const digest = (value: string) => createHash("sha256").update(value).digest();

/** Pendant une rotation, l'ancienne clé reste valable jusqu'à sa date d'expiration. */
export function isValidKey(presented: string, keys: StoredKey[], now = new Date()): boolean {
  const candidate = digest(presented);
  return keys.some(
    (key) =>
      (key.expiresAt === undefined || now < key.expiresAt) &&
      timingSafeEqual(candidate, Buffer.from(key.sha256, "hex")), // durée constante
  );
}
