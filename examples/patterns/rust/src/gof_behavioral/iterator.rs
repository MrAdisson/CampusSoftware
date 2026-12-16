//! Iterator · Billetterie : parcourir toutes les commandes d'une API paginée, une par une.
//! L'appelant ne voit pas les pages ; elles ne sont chargées qu'au besoin.

use std::cell::Cell;
use std::collections::VecDeque;

pub struct Page {
    pub items: Vec<String>,
    pub next: Option<usize>,
}

/// Fausse API paginée : compte les appels pour vérifier la paresse.
pub struct OrdersApi {
    pub total: usize,
    pub page_size: usize,
    pub calls: Cell<u32>,
}

impl OrdersApi {
    pub fn new(total: usize, page_size: usize) -> Self {
        Self {
            total,
            page_size,
            calls: Cell::new(0),
        }
    }

    pub fn page(&self, index: usize) -> Page {
        self.calls.set(self.calls.get() + 1);
        let start = index * self.page_size;
        let end = (start + self.page_size).min(self.total);
        Page {
            items: (start..end).map(|i| format!("o-{}", i + 1)).collect(),
            next: (end < self.total).then_some(index + 1),
        }
    }
}

// #region iterator
/// On implémente le trait `Iterator` : une seule méthode, `next`.
/// En échange, on reçoit gratuitement `take`, `filter`, `map`, `collect`, `for`…
pub struct OrderIterator<'a> {
    api: &'a OrdersApi,
    buffer: VecDeque<String>,
    next_page: Option<usize>,
}

impl<'a> OrderIterator<'a> {
    pub fn new(api: &'a OrdersApi) -> Self {
        Self {
            api,
            buffer: VecDeque::new(),
            next_page: Some(0),
        }
    }
}

impl Iterator for OrderIterator<'_> {
    type Item = String;

    fn next(&mut self) -> Option<String> {
        while self.buffer.is_empty() {
            let page = self.api.page(self.next_page?); // `?` : plus de page → None
            self.buffer.extend(page.items);
            self.next_page = page.next;
        }
        self.buffer.pop_front()
    }
}
// #endregion iterator

// #region from_fn
/// Sans struct : `iter::from_fn` produit les pages à la demande, `flatten` les met bout à bout.
pub fn all_orders(api: &OrdersApi) -> impl Iterator<Item = String> + '_ {
    let mut next = Some(0);
    std::iter::from_fn(move || {
        let page = api.page(next?);
        next = page.next;
        Some(page.items)
    })
    .flatten()
}
// #endregion from_fn

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parcourt_toutes_les_pages_comme_une_seule_suite() {
        let api = OrdersApi::new(7, 3);
        let all: Vec<String> = OrderIterator::new(&api).collect();
        assert_eq!(all, ["o-1", "o-2", "o-3", "o-4", "o-5", "o-6", "o-7"]);
        assert_eq!(all_orders(&OrdersApi::new(7, 3)).count(), 7);
    }

    #[test]
    fn ne_charge_que_les_pages_necessaires() {
        let api = OrdersApi::new(1000, 50);
        let first: Vec<String> = OrderIterator::new(&api).take(3).collect();
        assert_eq!(first, ["o-1", "o-2", "o-3"]);
        assert_eq!(api.calls.get(), 1);

        let api2 = OrdersApi::new(1000, 50);
        assert_eq!(all_orders(&api2).take(3).count(), 3);
        assert_eq!(api2.calls.get(), 1);
    }

    #[test]
    fn gere_une_liste_vide() {
        assert_eq!(OrderIterator::new(&OrdersApi::new(0, 10)).count(), 0);
    }
}
