package snippets.dependency_injection;

// Types que la fiche Dependency Injection suppose sans les montrer (écrits à la main, pas générés).
record Subscription(String id, String email, boolean isCancelled) {
    Subscription cancelled() {
        return new Subscription(id, email, true);
    }
}

interface Subscriptions {
    Subscription find(String id);

    void save(Subscription subscription);
}

interface Mailer {
    void send(String to, String template);
}
