// Généré depuis la fiche patterns/modern/result-type (bloc « GiftCard.java »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
package snippets.result_type;

import java.time.LocalDate;
import java.util.List;

public record GiftCard(String code, int balance, LocalDate expiresOn) { // solde en centimes
    public sealed interface Problem {
        record UnknownCode() implements Problem {}

        record Expired(LocalDate on) implements Problem {}

        record InsufficientBalance(int missing) implements Problem {}
    }

    public static Result<Integer, Problem> pay(
            List<GiftCard> cards, String code, int amount, LocalDate today) {
        return find(cards, code)
                .flatMap(card -> card.checkDate(today))
                .flatMap(card -> card.withdraw(amount));
    }

    private static Result<GiftCard, Problem> find(List<GiftCard> cards, String code) {
        for (GiftCard card : cards) {
            if (card.code.equals(code)) {
                return new Result.Ok<>(card);
            }
        }
        return new Result.Err<>(new Problem.UnknownCode());
    }

    private Result<GiftCard, Problem> checkDate(LocalDate today) {
        return today.isAfter(expiresOn)
                ? new Result.Err<>(new Problem.Expired(expiresOn))
                : new Result.Ok<>(this);
    }

    private Result<Integer, Problem> withdraw(int amount) {
        return balance >= amount
                ? new Result.Ok<>(balance - amount)
                : new Result.Err<>(new Problem.InsufficientBalance(amount - balance));
    }
}
