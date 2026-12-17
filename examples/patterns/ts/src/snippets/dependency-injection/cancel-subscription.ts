// Généré depuis la fiche patterns/modern/dependency-injection (bloc « cancel-subscription.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Subscription = { id: string; email: string; status: "active" | "cancelled" };

export interface Subscriptions {
  find(id: string): Promise<Subscription>;
  save(sub: Subscription): Promise<void>;
}

export interface Mailer {
  send(to: string, template: string): Promise<void>;
}

export class CancelSubscription {
  constructor(
    private readonly subscriptions: Subscriptions,
    private readonly mailer: Mailer,
  ) {}

  async run(id: string): Promise<void> {
    const sub = await this.subscriptions.find(id);
    await this.subscriptions.save({ ...sub, status: "cancelled" });
    await this.mailer.send(sub.email, "subscription-cancelled");
  }
}
