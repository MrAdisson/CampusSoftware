// Généré depuis la fiche patterns/modern/dependency-injection (bloc « cancel_subscription.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
#[derive(Clone)]
pub struct Subscription {
    pub id: String,
    pub email: String,
    pub cancelled: bool,
}

pub trait Subscriptions {
    fn find(&self, id: &str) -> Subscription;
    fn save(&self, sub: Subscription);
}

pub trait Mailer {
    fn send(&self, to: &str, template: &str);
}

pub struct CancelSubscription<S: Subscriptions, M: Mailer> {
    subscriptions: S,
    mailer: M,
}

impl<S: Subscriptions, M: Mailer> CancelSubscription<S, M> {
    pub fn new(subscriptions: S, mailer: M) -> Self {
        Self {
            subscriptions,
            mailer,
        }
    }

    pub fn run(&self, id: &str) {
        let sub = self.subscriptions.find(id);
        self.subscriptions.save(Subscription {
            cancelled: true,
            ..sub.clone()
        });
        self.mailer.send(&sub.email, "subscription-cancelled");
    }
}
