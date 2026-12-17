// Généré depuis la fiche patterns/ddd/aggregate (bloc « purchase_order.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
#[derive(Debug, Clone, PartialEq)]
pub struct OrderLine {
    pub product_id: String,
    pub quantity: u32,
    pub unit_price_cents: u64,
}

fn total(lines: &[OrderLine]) -> u64 {
    lines
        .iter()
        .map(|l| u64::from(l.quantity) * l.unit_price_cents)
        .sum()
}

pub struct PurchaseOrder {
    id: String,
    limit_cents: u64,
    lines: Vec<OrderLine>, // privé : on passe par les méthodes
}

impl PurchaseOrder {
    pub fn new(id: String, limit_cents: u64) -> Self {
        Self {
            id,
            limit_cents,
            lines: Vec::new(),
        }
    }

    pub fn id(&self) -> &str {
        &self.id
    }
    // Lecture seule : une tranche, pas le Vec lui-même
    pub fn lines(&self) -> &[OrderLine] {
        &self.lines
    }
    pub fn total_cents(&self) -> u64 {
        total(&self.lines)
    }

    pub fn add_line(&mut self, line: OrderLine) -> Result<(), String> {
        let mut next = self.lines.clone();
        next.push(line);
        self.apply(next)
    }

    pub fn change_quantity(&mut self, product_id: &str, quantity: u32) -> Result<(), String> {
        let mut next = self.lines.clone();
        for l in next.iter_mut().filter(|l| l.product_id == product_id) {
            l.quantity = quantity;
        }
        self.apply(next)
    }

    fn apply(&mut self, next: Vec<OrderLine>) -> Result<(), String> {
        if next.iter().any(|l| l.quantity == 0) {
            return Err("quantité invalide".into());
        }
        if total(&next) > self.limit_cents {
            return Err(format!(
                "plafond dépassé : {} > {}",
                total(&next),
                self.limit_cents
            ));
        }
        self.lines = next;
        Ok(())
    }
}
