// Généré depuis la fiche ai/architecture/cost-latency (bloc « chat_cost.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
/// Prix en dollars par million de tokens.
pub struct Price {
    pub input: f64,
    pub cache_write: f64,
    pub cache_read: f64,
    pub output: f64,
}

#[derive(Debug, Default, Clone, Copy, PartialEq)]
pub struct Usage {
    pub input: u64,
    pub cache_write: u64,
    pub cache_read: u64,
    pub output: u64,
}

impl Price {
    pub fn cost(&self, usage: Usage) -> f64 {
        let dollars = |tokens: u64, price: f64| tokens as f64 * price / 1_000_000.0;
        dollars(usage.input, self.input)
            + dollars(usage.cache_write, self.cache_write)
            + dollars(usage.cache_read, self.cache_read)
            + dollars(usage.output, self.output)
    }
}

/// Tailles en tokens.
pub struct Chat {
    pub messages: u64,
    pub instructions: u64,
    pub question: u64,
    pub answer: u64,
}

impl Chat {
    pub fn usage(&self, with_cache: bool) -> Usage {
        let mut usage = Usage::default();
        let mut cached = 0; // ce que le cache contient déjà
        for past in 0..self.messages {
            // Tout est renvoyé : instructions, échanges passés, nouvelle question
            let sent = self.instructions + past * (self.question + self.answer) + self.question;
            if with_cache {
                usage.cache_read += cached;
                usage.cache_write += sent - cached;
                cached = sent;
            } else {
                usage.input += sent;
            }
            usage.output += self.answer;
        }
        usage
    }
}
