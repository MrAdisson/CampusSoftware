/**
 * Sémantiques de livraison · Billetterie : selon la place de l'accusé de réception, une panne
 * du consommateur perd un billet ou l'émet deux fois. Simulation sans réseau ni horloge.
 */

export interface Message {
	readonly id: number; // donné par le broker, différent à chaque envoi
	readonly orderId: string; // donné par le métier, identique si on renvoie
}

// #region broker
export class Broker {
	private queue: Message[] = [];
	private sent = 0;

	send(orderId: string): void {
		this.queue.push({ id: ++this.sent, orderId });
	}

	/** Le message reste en file tant qu'il n'est pas acquitté. */
	receive(): Message | undefined {
		return this.queue[0];
	}

	ack(message: Message): void {
		this.queue = this.queue.filter((m) => m.id !== message.id);
	}
}
// #endregion broker

/** Ce qui se passe entre les deux étapes : rien, ou une panne (une exception). */
export type Between = () => void;
export type Effect = (message: Message) => void;

// #region consumers
/** Acquitter, puis traiter : une panne entre les deux perd le message. */
export function atMostOnce(broker: Broker, effect: Effect, between: Between = () => {}): void {
	const message = broker.receive();
	if (!message) return;
	broker.ack(message);
	between();
	effect(message);
}

/** Traiter, puis acquitter : une panne entre les deux le fait revenir. */
export function atLeastOnce(broker: Broker, effect: Effect, between: Between = () => {}): void {
	const message = broker.receive();
	if (!message) return;
	effect(message);
	between();
	broker.ack(message);
}
// #endregion consumers

// #region effects
export class Tickets {
	readonly issued: string[] = [];

	/** Ajoute à chaque appel : deux livraisons, deux billets. */
	issue = ({ orderId }: Message): void => {
		this.issued.push(`billet ${orderId}`);
	};

	/** Un billet par commande : la deuxième livraison ne change rien. */
	issueOnce = ({ orderId }: Message): void => {
		const ticket = `billet ${orderId}`;
		if (!this.issued.includes(ticket)) this.issued.push(ticket);
	};
}
// #endregion effects
