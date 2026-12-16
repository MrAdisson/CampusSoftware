/**
 * Modèles de cohérence · Billetterie : un primaire, des réplicas en retard, et une session
 * qui relit toujours ce qu'elle a écrit. Simulation sans réseau ni horloge : la réplication
 * n'avance que lorsqu'on le demande, le retard est donc reproductible.
 */

/** Un nœud qu'on peut lire. Sa position dit jusqu'où il a appliqué le journal. */
export interface ReadNode {
	readonly position: number;
	get(key: string): string | undefined;
}

interface Write {
	readonly key: string;
	readonly value: string;
}

// #region replication
export class Primary implements ReadNode {
	readonly log: Write[] = [];
	private readonly data = new Map<string, string>();

	get position(): number {
		return this.log.length;
	}

	/** Répond dès que l'écriture est locale, sans attendre les réplicas. */
	write(key: string, value: string): number {
		this.log.push({ key, value });
		this.data.set(key, value);
		return this.position;
	}

	get(key: string): string | undefined {
		return this.data.get(key);
	}
}

export class Replica implements ReadNode {
	position = 0;
	private readonly data = new Map<string, string>();

	constructor(private readonly primary: Primary) {}

	/** Rejoue le journal dans l'ordre. Entre deux appels, le réplica est en retard. */
	catchUp(): void {
		for (const { key, value } of this.primary.log.slice(this.position)) this.data.set(key, value);
		this.position = this.primary.position;
	}

	get(key: string): string | undefined {
		return this.data.get(key);
	}
}
// #endregion replication

// #region session
export class Session {
	/** Position que tout nœud lu par cette session doit avoir atteinte. */
	private seen = 0;

	constructor(private readonly primary: Primary) {}

	write(key: string, value: string): void {
		this.seen = this.primary.write(key, value); // « read your writes »
	}

	/** `replica` est le nœud choisi par le répartiteur de charge. */
	read(key: string, replica: ReadNode): string | undefined {
		const node = replica.position >= this.seen ? replica : this.primary;
		this.seen = Math.max(this.seen, node.position); // lectures monotones
		return node.get(key);
	}
}
// #endregion session
