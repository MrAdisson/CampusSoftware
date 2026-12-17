// Généré depuis la fiche system/communication/publish-subscribe (bloc « topic.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
/** Un sujet : chaque abonnement a sa propre file, avec sa copie des messages. */
export class Topic<M> {
  private readonly queues = new Map<string, M[]>();

  subscribe(subscription: string): void {
    if (!this.queues.has(subscription)) this.queues.set(subscription, []);
  }

  publish(message: M): void {
    for (const queue of this.queues.values()) queue.push(message);
  }

  /** Prend le prochain message de CET abonnement. Les autres gardent leur copie. */
  pull(subscription: string): M | undefined {
    return this.queues.get(subscription)?.shift();
  }
}
