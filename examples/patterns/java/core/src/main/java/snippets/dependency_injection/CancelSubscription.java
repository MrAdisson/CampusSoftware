// Généré depuis la fiche patterns/modern/dependency-injection (bloc « CancelSubscription.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.dependency_injection;

public final class CancelSubscription {
    private final Subscriptions subscriptions;
    private final Mailer mailer;

    public CancelSubscription(Subscriptions subscriptions, Mailer mailer) {
        this.subscriptions = subscriptions;
        this.mailer = mailer;
    }

    public void run(String id) {
        Subscription sub = subscriptions.find(id);
        subscriptions.save(sub.cancelled());
        mailer.send(sub.email(), "subscription-cancelled");
    }
}
