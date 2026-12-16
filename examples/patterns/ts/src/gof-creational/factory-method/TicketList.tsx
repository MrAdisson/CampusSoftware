import type { ComponentType } from 'react';
import type { Seat } from './tickets';

// #region react
/** Chaque format sait s'afficher. */
export const PdfPreview = ({ seat }: { seat: Seat }) => <span className="pdf">{seat.row}{seat.number} · {seat.holder}</span>;
export const WalletPreview = ({ seat }: { seat: Seat }) => <span className="wallet">{seat.row}{seat.number}</span>;

/**
 * La liste ne sait pas quel composant créer pour chaque place : on le lui passe.
 * C'est la factory method version React (props `as`, `components`, `slots`).
 */
export function TicketList({ seats, Ticket = PdfPreview }: { seats: Seat[]; Ticket?: ComponentType<{ seat: Seat }> }) {
	return (
		<ul>
			{seats.map((seat) => (
				<li key={`${seat.row}${seat.number}`}>
					<Ticket seat={seat} />
				</li>
			))}
		</ul>
	);
}
// #endregion react
