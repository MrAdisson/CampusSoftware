// Généré depuis la fiche patterns/idioms-ts/discriminated-unions (bloc « room-search.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type RoomSearch =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; rooms: string[] }
  | { status: "error"; message: string };

export function describe(search: RoomSearch): string {
  switch (search.status) {
    case "idle":
      return "Choisissez vos dates";
    case "loading":
      return "Recherche en cours…";
    case "success": // ici, `rooms` existe, et `message` n'existe pas
      return `${search.rooms.length} chambre(s) libre(s)`;
    case "error":
      return `Recherche impossible : ${search.message}`;
    default:
      return assertNever(search);
  }
}

/** N'accepte aucun type : l'appel ne compile que si tous les cas sont traités au-dessus. */
function assertNever(value: never): never {
  throw new Error(`cas non traité : ${JSON.stringify(value)}`);
}
