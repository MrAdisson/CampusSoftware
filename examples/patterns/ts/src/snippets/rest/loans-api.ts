// Généré depuis la fiche system/api/rest (bloc « loans-api.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
type Loan = { id: string; bookId: string; memberId: string };
const loans = new Map<string, Loan>();

/** Une erreur lisible par un programme, au format de la RFC 9457. */
const problem = (status: number, title: string) =>
  Response.json({ status, title }, { status, headers: { "Content-Type": "application/problem+json" } });

export async function handle(request: Request): Promise<Response> {
  const [, resource, id] = new URL(request.url).pathname.split("/");
  if (resource !== "loans") return problem(404, "Ressource inconnue");

  if (request.method === "POST" && !id) {
    const { bookId, memberId } = (await request.json()) as Omit<Loan, "id">;
    const taken = [...loans.values()].some((loan) => loan.bookId === bookId);
    if (taken) return problem(409, "Ce livre est déjà emprunté"); // en conflit avec l'état actuel
    const loan = { id: crypto.randomUUID(), bookId, memberId };
    loans.set(loan.id, loan);
    return Response.json(loan, { status: 201, headers: { Location: `/loans/${loan.id}` } });
  }
  if (request.method === "GET" && id) {
    const loan = loans.get(id);
    return loan ? Response.json(loan) : problem(404, "Prêt introuvable");
  }
  if (request.method === "DELETE" && id) {
    loans.delete(id); // déjà rendu ? même résultat
    return new Response(null, { status: 204 });
  }
  return new Response(null, { status: 405, headers: { Allow: id ? "GET, DELETE" : "POST" } });
}
