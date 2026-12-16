import { describe, expect, it } from 'vitest';
import { Issuer, PdfIssuer, TicketIssuer, WalletIssuer, ticketFactories, type Seat, type Ticket } from './tickets';

const ada: Seat = { eventId: 'jazz-2027', row: 'B', number: 12, holder: 'Ada' };
const alan: Seat = { eventId: 'jazz-2027', row: 'B', number: 13, holder: 'Alan' };
const seats = [ada, alan];

describe('Factory Method : émission de billets', () => {
	it('chaque sous-classe crée son propre type de billet', () => {
		expect(new PdfIssuer().issue(seats).map((t) => t.format)).toEqual(['pdf', 'pdf']);
		expect(new WalletIssuer().issue(seats).map((t) => t.format)).toEqual(['wallet', 'wallet']);
	});

	it("la logique d'émission est partagée par tous les formats", () => {
		const mixed = [...seats, { ...ada, eventId: 'rock-2027' }];
		expect(() => new PdfIssuer().issue(mixed)).toThrow('un seul événement');
		expect(() => new WalletIssuer().issue(mixed)).toThrow('un seul événement');
	});

	it("un nouveau format s'ajoute sans modifier TicketIssuer", () => {
		class SmsIssuer extends TicketIssuer {
			protected createTicket(seat: Seat): Ticket {
				return { format: 'sms', render: () => `Billet ${seat.row}${seat.number}` };
			}
		}
		expect(new SmsIssuer().issue([ada]).map((t) => t.render())).toEqual(['Billet B12']);
	});

	it('variante fonctionnelle : la factory est une fonction', () => {
		expect(new Issuer(ticketFactories.wallet).issue(seats).map((t) => t.format)).toEqual(['wallet', 'wallet']);
		expect(new Issuer(ticketFactories.pdf).issue([alan]).map((t) => t.render())).toEqual(['PDF · jazz-2027 · rang B, place 13 · Alan']);
	});
});
