import { createServer } from 'node:http';
import { reserveSeatsHandler } from './adapters/in/http.ts';
import { InMemoryEventRepository, InMemoryOrderRepository, randomIds, systemClock } from './adapters/out/in-memory.ts';
import { ReserveSeatsService } from './application/reserve-seats.ts';
import { Event } from './domain/event.ts';

// #region composition-root
/**
 * RACINE DE COMPOSITION : le seul endroit qui connaît toutes les pièces et les assemble.
 * Changer de base de données = changer une ligne ici.
 */
const events = new InMemoryEventRepository([new Event('jazz-2027', 'Nuit du jazz', 300, 4500)]);
const useCase = new ReserveSeatsService(events, new InMemoryOrderRepository(), systemClock, randomIds);

createServer(reserveSeatsHandler(useCase)).listen(3000, () =>
	console.log('POST http://localhost:3000/events/jazz-2027/reservations  {"quantity": 2}'),
);
// #endregion composition-root
