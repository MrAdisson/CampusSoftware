import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TicketList, WalletPreview } from './TicketList';

const seats = [{ eventId: 'jazz-2027', row: 'B', number: 12, holder: 'Ada' }];

describe('Factory Method en React', () => {
	it('le parent choisit le composant à créer', () => {
		expect(renderToStaticMarkup(<TicketList seats={seats} />)).toContain('class="pdf"');
		expect(renderToStaticMarkup(<TicketList seats={seats} Ticket={WalletPreview} />)).toContain('class="wallet"');
	});
});
