use chrono::NaiveDate;
use std::time::SystemTime;

use super::aggregate::{OrderLine, PurchaseOrder};
use super::domain_event::{Booking as EventBooking, BookingEvent};
use super::domain_service::{LoyaltyTier, Quote, RatePlan, quote_stay};
use super::entity::{Booking, BookingId, Status};
use super::value_object::StayPeriod;

fn d(m: u32, j: u32) -> NaiveDate {
    NaiveDate::from_ymd_opt(2026, m, j).unwrap()
}

fn stay(start: u32, end: u32) -> StayPeriod {
    StayPeriod::new(d(7, start), d(7, end)).unwrap()
}

#[test]
fn value_object_egalite_et_validation() {
    let a = stay(14, 17);
    assert_eq!(a, stay(14, 17));
    assert_eq!(a.nights(), 3);
    assert_eq!(a.extended_by(2).unwrap().nights(), 5);
    assert!(a.overlaps(&stay(16, 20)));
    assert!(!a.overlaps(&stay(17, 20)));
    assert!(StayPeriod::new(d(7, 17), d(7, 14)).is_err());
}

#[test]
fn entity_egalite_par_identifiant() {
    let mut b = Booking::new(BookingId(1), stay(14, 17));
    assert_eq!(b, Booking::new(BookingId(1), stay(20, 22)));
    assert_ne!(b, Booking::new(BookingId(2), stay(14, 17)));
    b.reschedule(stay(16, 19)).unwrap();
    assert_eq!(b.period().nights(), 3);
    b.cancel();
    assert_eq!(b.status(), Status::Cancelled);
    assert!(b.reschedule(stay(20, 21)).is_err());
    assert_eq!(b.id(), BookingId(1));
}

#[test]
fn aggregate_aucun_chemin_ne_depasse_le_plafond() {
    let line = |p: &str, q, u| OrderLine {
        product_id: p.into(),
        quantity: q,
        unit_price_cents: u,
    };
    let mut po = PurchaseOrder::new("PO-1".into(), 100_000);
    po.add_line(line("chaise", 4, 15_000)).unwrap();
    assert!(po.add_line(line("bureau", 1, 45_000)).is_err());
    assert!(po.change_quantity("chaise", 7).is_err());
    assert!(po.change_quantity("chaise", 0).is_err());
    assert_eq!(po.total_cents(), 60_000);
    po.change_quantity("chaise", 6).unwrap();
    assert_eq!(po.total_cents(), 90_000);
    assert_eq!(po.lines().len(), 1);
    assert_eq!(po.id(), "PO-1");
}

#[test]
fn domain_event_un_seul_evenement() {
    let mut b = EventBooking::new(1, "101".into());
    let now = SystemTime::now();
    let expected = BookingEvent::Cancelled {
        booking_id: 1,
        room_id: "101".into(),
        at: now,
    };
    assert_eq!(b.cancel(now), Some(expected));
    assert_eq!(b.cancel(now), None);
}

#[test]
fn domain_service_devis() {
    struct Plan;
    impl RatePlan for Plan {
        fn total_for(&self, s: &StayPeriod) -> u64 {
            s.nights() as u64 * 12_000
        }
    }
    let q = quote_stay(&stay(14, 17), &Plan, LoyaltyTier::Gold, 250, 2);
    let expected = Quote {
        subtotal_cents: 36_000,
        discount_cents: 3_600,
        tax_cents: 1_500,
    };
    assert_eq!(q, expected);
    assert_eq!(
        quote_stay(&stay(14, 17), &Plan, LoyaltyTier::Standard, 0, 1).discount_cents,
        0
    );
    assert_eq!(
        quote_stay(&stay(14, 17), &Plan, LoyaltyTier::Silver, 0, 1).discount_cents,
        1_800
    );
}

#[test]
fn specification_annulation_gratuite() {
    use super::specification::{Booking, Rate, Status, free_cancellation};
    use std::time::Duration;
    let now = SystemTime::UNIX_EPOCH + Duration::from_secs(1_000_000);
    let at = |h: u64| now + Duration::from_secs(h * 3600);
    let b = |status, rate, h| Booking {
        status,
        rate,
        check_in: at(h),
    };
    let spec = free_cancellation(now);
    assert!(spec(&b(Status::Confirmed, Rate::Flexible, 48)));
    assert!(!spec(&b(Status::Confirmed, Rate::Flexible, 47)));
    assert!(!spec(&b(Status::Confirmed, Rate::NonRefundable, 100)));
    assert!(!spec(&b(Status::Cancelled, Rate::Flexible, 100)));
}

#[test]
fn repository_en_memoire() {
    use super::repository::{BookingRepository, InMemoryBookingRepository};
    let mut repo = InMemoryBookingRepository::default();
    repo.save(Booking::new(BookingId(2), stay(14, 17)));
    repo.save(Booking::new(BookingId(1), stay(14, 16)));
    repo.save(Booking::new(BookingId(3), stay(15, 16)));
    let arrivals = repo.arriving_on(d(7, 14));
    let ids: Vec<u128> = arrivals.iter().map(|b| b.id().0).collect();
    assert_eq!(ids, vec![1, 2]);
    let mut copy = repo.by_id(BookingId(1)).unwrap();
    copy.cancel(); // une copie : le dépôt ne change pas sans save
    assert_eq!(
        repo.by_id(BookingId(1)).unwrap().status(),
        Status::Confirmed
    );
    assert!(repo.by_id(BookingId(9)).is_none());
}

#[test]
fn dto_depuis_reservation() {
    use super::dto::BookingResponse;
    let b = Booking::new(BookingId(7), stay(14, 17));
    let expected = BookingResponse {
        id: "7".into(),
        check_in: "2026-07-14".into(),
        check_out: "2026-07-17".into(),
        nights: 3,
        cancelled: false,
    };
    assert_eq!(BookingResponse::from(&b), expected);
}

#[test]
fn newtype_costs_nothing_and_hides_the_card_number() {
    use super::newtype::{BookingId as Booking, CardNumber, GuestId, refund};
    assert_eq!(size_of::<GuestId>(), size_of::<u32>());
    assert!(refund(Booking(42), GuestId(7)).contains("42"));
    let card = CardNumber::parse("4242 4242 4242 4242").unwrap();
    assert_eq!(format!("{card:?}"), "CardNumber(**** 4242)");
    assert!(CardNumber::parse("4242").is_err());
    assert!(CardNumber::parse("4242 4242 4242 424x").is_err());
}

#[test]
fn discriminated_union_gives_each_state_its_own_data() {
    use super::discriminated_unions::{RoomSearch, describe};
    let found = RoomSearch::Success {
        rooms: vec!["204".into(), "310".into()],
    };
    assert!(describe(&found).starts_with('2'));
    assert!(
        describe(&RoomSearch::Failure {
            message: "timeout".into()
        })
        .contains("timeout")
    );
}

#[test]
fn try_from_checks_the_effort_and_from_goes_back() {
    use super::from_into_effort::{Effort, EffortError};
    let effort = Effort::try_from(7).unwrap();
    assert_eq!(u8::from(effort), 7);
    let back: u8 = effort.into();
    assert_eq!(back, 7);
    assert_eq!(Effort::try_from(0), Err(EffortError(0)));
    assert_eq!(Effort::try_from(11), Err(EffortError(11)));
    let via_try_into: Result<Effort, _> = 10u8.try_into();
    assert!(via_try_into.is_ok());
}

#[test]
fn question_mark_converts_each_error_through_from() {
    use super::from_into_effort::{Effort, EffortError};
    use super::from_into_import::{ImportError, Run, parse_run};
    assert_eq!(
        parse_run("Sortie du dimanche;12.5;7"),
        Ok(Run::new(
            "Sortie du dimanche",
            12.5,
            Effort::try_from(7).unwrap()
        ))
    );
    assert_eq!(parse_run("Fractionné;8"), Err(ImportError::MissingField));
    assert!(matches!(
        parse_run("Fractionné;huit;7"),
        Err(ImportError::Distance(_))
    ));
    assert!(matches!(
        parse_run("Fractionné;8;fort"),
        Err(ImportError::EffortNotANumber(_))
    ));
    assert_eq!(
        parse_run("Fractionné;8;11"),
        Err(ImportError::EffortOutOfRange(EffortError(11)))
    );
}

#[test]
fn impl_into_string_accepts_str_and_string() {
    use super::from_into_effort::Effort;
    use super::from_into_import::Run;
    let effort = Effort::try_from(3).unwrap();
    let from_str = Run::new("Footing", 5.0, effort);
    let from_string = Run::new(String::from("Footing"), 5.0, effort);
    assert_eq!(from_str, from_string);
}

#[test]
fn each_refusal_carries_its_own_data() {
    use super::result_type::{GiftCard, GiftCardError, pay};
    let cards = [GiftCard {
        code: "NOEL-2025".into(),
        balance: 5000,
        expires_on: "2026-12-31".into(),
    }];
    let today = "2026-06-01";
    assert_eq!(pay(&cards, "NOEL-2025", 4500, today), Ok(500));
    assert_eq!(pay(&cards, "NOEL-2025", 5000, today), Ok(0));
    assert_eq!(
        pay(&cards, "NOEL-2025", 6250, today),
        Err(GiftCardError::InsufficientBalance { missing: 1250 })
    );
    assert_eq!(
        pay(&cards, "PAQUES", 100, today),
        Err(GiftCardError::UnknownCode)
    );
    assert_eq!(pay(&cards, "NOEL-2025", 100, "2026-12-31"), Ok(4900));
    assert_eq!(
        pay(&cards, "NOEL-2025", 9999, "2027-01-01"),
        Err(GiftCardError::Expired {
            on: "2026-12-31".into()
        })
    );
}

#[test]
fn only_a_parcel_in_preparation_can_change_address() {
    use super::exhaustive_checks::ParcelStatus::*;
    assert!(Preparing.can_change_address());
    for status in [InTransit, AtPickupPoint, Delivered, Returned] {
        assert!(!status.can_change_address());
    }
}

mod chat_cost {
    use crate::snippets::chat_cost::{Chat, Price, Usage};

    /// Claude Sonnet 5.5, December 2026.
    const PRICE: Price = Price {
        input: 2.0,
        cache_write: 2.5,
        cache_read: 0.1,
        output: 10.0,
    };

    fn chat(messages: u64) -> Chat {
        Chat {
            messages,
            instructions: 3000,
            question: 50,
            answer: 300,
        }
    }

    #[test]
    fn the_table_of_the_page_is_right() {
        let cents = |usage| (PRICE.cost(usage) * 100.0).round();
        for (messages, without, with) in [(5, 5.0, 3.0), (20, 32.0, 10.0), (40, 91.0, 20.0)] {
            assert_eq!(cents(chat(messages).usage(false)), without, "{messages}");
            assert_eq!(cents(chat(messages).usage(true)), with, "{messages}");
        }
        let ratio = PRICE.cost(chat(40).usage(false)) / PRICE.cost(chat(5).usage(false));
        assert_eq!(ratio.round(), 17.0);
    }

    #[test]
    fn the_cache_changes_the_price_of_reading_not_what_is_read() {
        let (without, with) = (chat(20).usage(false), chat(20).usage(true));
        assert_eq!(without.input, with.cache_read + with.cache_write);
        assert_eq!(without.output, with.output);
        assert_eq!(
            with,
            Usage {
                input: 0,
                cache_write: 9700,
                cache_read: 117_800,
                output: 6000
            }
        );
    }

    #[test]
    fn a_single_message_costs_more_with_a_cache() {
        assert!(PRICE.cost(chat(1).usage(true)) > PRICE.cost(chat(1).usage(false)));
        assert_eq!(chat(0).usage(true), Usage::default());
    }
}

mod reranking {
    use crate::snippets::reranking::*;

    /// Scores each passage by its place in the list, so a test can pick any score.
    struct Fixed(Vec<f64>);
    impl Reranker for Fixed {
        fn score(&self, _: &str, _: &[Passage]) -> Result<Vec<f64>, RerankError> {
            Ok(self.0.clone())
        }
    }
    struct Down;
    impl Reranker for Down {
        fn score(&self, _: &str, _: &[Passage]) -> Result<Vec<f64>, RerankError> {
            Err(RerankError("timeout".into()))
        }
    }

    fn passages(count: usize) -> Vec<Passage> {
        (1..=count)
            .map(|n| Passage {
                id: format!("p{n}"),
                text: format!("passage {n}"),
            })
            .collect()
    }

    fn ids(selection: &Selection) -> Vec<&str> {
        selection.passages.iter().map(|p| p.id.as_str()).collect()
    }

    #[test]
    fn the_ninth_passage_comes_first() {
        let mut scores = vec![0.4; 10];
        scores[8] = 0.95;
        let best = best_passages(&Fixed(scores), "after departure?", passages(10), 0.3, 5);
        assert_eq!(ids(&best), ["p9", "p1", "p2", "p3", "p4"]); // equal scores keep the search order
        assert!(best.reranked);
    }

    #[test]
    fn nothing_good_enough_means_an_empty_answer() {
        let scores = vec![0.1, 0.2, f64::NAN];
        let best = best_passages(&Fixed(scores), "?", passages(3), 0.3, 5);
        assert!(best.passages.is_empty() && best.reranked);
    }

    #[test]
    fn the_search_order_is_kept_when_the_reranker_fails() {
        let best = best_passages(&Down, "?", passages(10), 0.3, 2);
        assert_eq!(ids(&best), ["p1", "p2"]);
        assert!(!best.reranked);
        // an incomplete answer is a failure too: scores could belong to other passages
        assert!(!best_passages(&Fixed(vec![0.9]), "?", passages(3), 0.3, 2).reranked);
    }
}

mod receipts {
    use crate::snippets::receipts::*;
    use std::cell::Cell;

    /// Always gives the same answer, and counts how often it is asked.
    struct Fake(Option<Receipt>, Cell<u32>);
    impl Reader for Fake {
        fn read(&self, _: &[u8]) -> Option<Receipt> {
            self.1.set(self.1.get() + 1);
            self.0.clone()
        }
    }
    fn answers(lines: &[u32], total: u32) -> Fake {
        let lines = lines.to_vec();
        Fake(Some(Receipt { lines, total }), Cell::new(0))
    }
    fn level(outcome: Outcome) -> Option<usize> {
        match outcome {
            Outcome::Read { level, .. } => Some(level),
            Outcome::NeedsPerson => None,
        }
    }

    #[test]
    fn the_large_model_is_not_asked_when_the_small_one_is_right() {
        let (small, large) = (answers(&[250, 400], 650), answers(&[250, 400], 650));
        assert_eq!(level(read_receipt(b"", &[&small, &large])), Some(0));
        assert_eq!(large.1.get(), 0);
    }

    #[test]
    fn a_wrong_sum_or_a_failure_goes_up_one_level() {
        let large = answers(&[250, 400], 650);
        for small in [answers(&[250, 40], 650), Fake(None, Cell::new(0))] {
            assert_eq!(level(read_receipt(b"", &[&small, &large])), Some(1));
        }
    }

    #[test]
    fn nobody_is_right_so_a_person_reads_it() {
        let empty = answers(&[], 0); // an empty reading must not pass as consistent
        let huge = answers(&[u32::MAX, 1], 0); // nor a sum that overflows
        assert_eq!(read_receipt(b"", &[&empty, &huge]), Outcome::NeedsPerson);
        assert_eq!(read_receipt(b"", &[]), Outcome::NeedsPerson);
    }

    #[test]
    fn the_table_of_the_page_is_right() {
        let cascade = |small: u32, large: u32, going_up: u32| 100 * small + going_up * large;
        for (going_up, cents) in [(10, 300), (25, 600), (60, 1_300), (95, 2_000)] {
            assert_eq!(cascade(1, 20, going_up), cents);
        }
        assert_eq!(cascade(1, 4, 75), 100 * 4); // four times dearer: nothing left to gain
    }
}
