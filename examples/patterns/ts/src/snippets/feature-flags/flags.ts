// Généré depuis la fiche system/ops/feature-flags (bloc « flags.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { createHash } from "node:crypto";

export type Flag = { enabled: boolean; percent: number; team?: string[] };
export type Flags = Record<string, Flag>;

/** Range un client dans une case fixe de 0 à 99, différente pour chaque drapeau. */
export function bucket(flag: string, customerId: string): number {
  const digest = createHash("sha256").update(`${flag}:${customerId}`).digest();
  return digest.readUInt32BE(0) % 100;
}

export function isOn(flags: Flags, name: string, customerId: string): boolean {
  const flag = flags[name];
  if (!flag?.enabled) return false; // éteint ou inconnu : comportement actuel
  if (flag.team?.includes(customerId)) return true;
  return bucket(name, customerId) < flag.percent;
}
