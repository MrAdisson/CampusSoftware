// Généré depuis la fiche system/migration/strangler-fig (bloc « strangler-route.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
/** Pour chaque début d'adresse migré : la part d'utilisateurs (0 à 100) sur le nouveau système. */
export type Rollout = Record<string, number>;

/** Un nombre de 0 à 99, toujours le même pour un utilisateur donné. */
export function bucket(userId: string): number {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return hash % 100;
}

export function systemFor(path: string, userId: string, rollout: Rollout): "new" | "legacy" {
  const [share = 0] = Object.entries(rollout)
    .filter(([prefix]) => path.startsWith(prefix))
    .sort(([a], [b]) => b.length - a.length) // la règle la plus précise l'emporte
    .map(([, value]) => value);
  return bucket(userId) < share ? "new" : "legacy";
}
