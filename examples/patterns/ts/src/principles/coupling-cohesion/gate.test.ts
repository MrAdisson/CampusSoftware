import { describe, expect, it } from 'vitest';
import { admitted, admittedBefore, readTickets } from './gate';

const V1 = 'code;zone;status\nrock-25-1;B;1\nrock-25-2;B;2\n';
// La billetterie ajoute une colonne « gate » : le même contenu, un format qui a bougé.
const V2 = 'code;gate;zone;status\nrock-25-1;nord;B;1\nrock-25-2;nord;B;2\n';

describe('Couplage : fichier de billets lu par le tourniquet', () => {
	it('les deux versions refusent le billet déjà scanné', () => {
		expect(admittedBefore(V1)).toEqual(['rock-25-1']);
		expect(admitted(readTickets(V1))).toEqual(['rock-25-1']);
	});

	it('avant : une colonne ajoutée laisse entrer un billet déjà scanné, sans erreur', () => {
		expect(admittedBefore(V2)).toEqual(['rock-25-1', 'rock-25-2']);
	});

	it('après : la colonne ajoutée ne change rien', () => {
		expect(admitted(readTickets(V2))).toEqual(['rock-25-1']);
	});

	it('après : le couplage qui reste (les noms, les codes) casse bruyamment', () => {
		expect(() => readTickets('code;state\nrock-25-1;1')).toThrow('colonne absente : status');
		expect(() => readTickets('code;status\nrock-25-1;9')).toThrow('statut inconnu : 9');
	});
});
