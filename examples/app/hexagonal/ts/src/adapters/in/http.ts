import type { IncomingMessage, ServerResponse } from 'node:http';
import type { ReserveSeats } from '../../application/ports/in.ts';
import { EventNotFound } from '../../application/reserve-seats.ts';
import { NotEnoughSeats } from '../../domain/event.ts';

// #region adapter-in
/**
 * ADAPTATEUR ENTRANT : traduit HTTP → port entrant, et erreurs métier → codes HTTP.
 * C'est la seule couche qui connaît HTTP. Une CLI serait un autre adaptateur du même port.
 */
export function reserveSeatsHandler(useCase: ReserveSeats) {
	return async (req: IncomingMessage, res: ServerResponse) => {
		const match = req.url?.match(/^\/events\/([^/]+)\/reservations$/);
		if (req.method !== 'POST' || !match) return send(res, 404, { error: 'not found' });

		const body = JSON.parse(await readBody(req)) as { quantity: number };
		try {
			const result = await useCase.execute({ eventId: match[1]!, quantity: body.quantity });
			send(res, 201, result);
		} catch (e) {
			if (e instanceof EventNotFound) return send(res, 404, { error: 'event not found' });
			if (e instanceof NotEnoughSeats) return send(res, 409, { error: e.message, available: e.available });
			if (e instanceof RangeError) return send(res, 400, { error: e.message });
			throw e;
		}
	};
}
// #endregion adapter-in

function send(res: ServerResponse, status: number, body: unknown) {
	res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage): Promise<string> {
	let data = '';
	for await (const chunk of req) data += chunk;
	return data || '{}';
}
