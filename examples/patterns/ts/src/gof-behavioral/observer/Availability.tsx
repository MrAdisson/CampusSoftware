import { useSyncExternalStore } from 'react';
import type { EventStock } from './stock';

// #region react
/**
 * React s'abonne au sujet avec useSyncExternalStore : le composant est un observateur.
 * React gère l'abonnement ET le désabonnement (au démontage) : pas de fuite.
 */
export function Availability({ stock }: { stock: EventStock }) {
	const available = useSyncExternalStore(
		(onChange) => stock.subscribe(onChange), // s'abonner ; renvoie le désabonnement
		() => stock.current, // lire l'état actuel
		() => stock.current, // idem pour le rendu serveur
	);
	return available === 0 ? <span className="sold-out">Complet</span> : <span>{available} places</span>;
}
// #endregion react
