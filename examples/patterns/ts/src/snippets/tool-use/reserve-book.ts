// Généré depuis la fiche ai/agents/tool-use-mcp (bloc « reserve-book.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { ToolError, type Tool } from "./run-tool";

export interface Library {
  findBook(id: string): Promise<{ title: string } | undefined>;
  reserve(bookId: string, cardNumber: string): Promise<{ pickupBefore: string }>;
}

export const reserveBook = (library: Library): Tool => ({
  name: "reserve_book",
  description:
    "Réserve un livre pour la personne connectée. " +
    "Appeler d'abord search_books, qui donne bookId. " +
    "Ne prolonge pas un prêt en cours : pour cela, utiliser extend_loan.",
  inputSchema: {
    type: "object",
    properties: {
      bookId: { type: "string", description: "Rendu par search_books. Exemple : BK-204" },
    },
    required: ["bookId"],
    additionalProperties: false,
  },
  needsApproval: true,

  async run({ bookId }, session) {
    if (typeof bookId !== "string") throw new ToolError("bookId est obligatoire. Exemple : BK-204");
    const book = await library.findBook(bookId);
    if (!book) throw new ToolError(`Aucun livre ${bookId}. Le chercher d'abord avec search_books.`);

    const { pickupBefore } = await library.reserve(bookId, session.cardNumber);
    return `« ${book.title} » est réservé, à retirer avant le ${pickupBefore}.`;
  },
});
