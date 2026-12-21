package snippets.result_type;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import snippets.result_type.GiftCard.Problem;

class GiftCardTest {
    private static final LocalDate LAST_DAY = LocalDate.of(2026, 12, 31);
    private static final LocalDate TODAY = LocalDate.of(2026, 6, 1);
    private final List<GiftCard> cards = List.of(new GiftCard("NOEL-2025", 5000, LAST_DAY));

    @Test
    void aSuccessfulPaymentGivesTheNewBalance() {
        assertEquals(new Result.Ok<>(500), GiftCard.pay(cards, "NOEL-2025", 4500, TODAY));
        assertEquals(new Result.Ok<>(4900), GiftCard.pay(cards, "NOEL-2025", 100, LAST_DAY));
    }

    @Test
    void eachRefusalCarriesItsOwnData() {
        assertEquals(
                new Result.Err<>(new Problem.UnknownCode()),
                GiftCard.pay(cards, "PAQUES", 100, TODAY));
        assertEquals(
                new Result.Err<>(new Problem.InsufficientBalance(1250)),
                GiftCard.pay(cards, "NOEL-2025", 6250, TODAY));
    }

    @Test
    void theFirstFailingStepWins() {
        assertEquals(
                new Result.Err<>(new Problem.Expired(LAST_DAY)),
                GiftCard.pay(cards, "NOEL-2025", 9999, LAST_DAY.plusDays(1)));
    }
}
