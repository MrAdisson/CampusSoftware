// #region port-in
/**
 * PORT ENTRANT (driving) : ce que l'application OFFRE au monde extérieur.
 * Un contrôleur HTTP, une CLI, un consommateur de messages ou un test l'appellent.
 */
export interface ReserveSeats {
	execute(command: { eventId: string; quantity: number }): Promise<{ orderId: string; total: number }>;
}
// #endregion port-in
