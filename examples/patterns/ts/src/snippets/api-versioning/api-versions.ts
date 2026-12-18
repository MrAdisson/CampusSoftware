// Généré depuis la fiche system/api/api-versioning (bloc « api-versions.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
type Body = Record<string, unknown>;

/** Du plus récent au plus ancien : la date du changement, et comment retrouver la forme d'avant. */
const changes: { since: string; undo: (body: Body) => Body }[] = [
  {
    since: "2026-09-01", // `verified` (oui ou non) est devenu `status`
    undo: ({ status, ...rest }) => ({ ...rest, verified: status === "verified" }),
  },
  {
    since: "2026-03-01", // `name` a été coupé en deux
    undo: ({ firstName, lastName, ...rest }) => ({ ...rest, name: `${firstName} ${lastName}` }),
  },
];

export function forVersion(current: Body, clientVersion: string): Body {
  return changes
    .filter((change) => change.since > clientVersion)
    .reduce((body, change) => change.undo(body), current);
}
