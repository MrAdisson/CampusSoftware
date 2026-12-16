package patterns.gof_behavioral.chain_of_responsibility;

import static org.assertj.core.api.Assertions.assertThat;
import static patterns.gof_behavioral.chain_of_responsibility.Refunds.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.Test;

class RefundsTest {
    /** Les deux formes, maillons liés et liste de fonctions, doivent décider pareil. */
    private static final List<Handler> BOTH_FORMS = List.of(refundDesk()::handle, DECIDE);

    private static RefundRequest request(long amountCents, int daysBeforeEvent) {
        return new RefundRequest("o-1", amountCents, daysBeforeEvent);
    }

    @Test
    void unSeulMaillonTraiteLaDemande() {
        for (var chain : BOTH_FORMS) {
            assertThat(chain.handle(request(3_000, 30))).contains(new Decision("automatique", true));
            assertThat(chain.handle(request(15_000, 30))).contains(new Decision("support", true));
        }
    }

    @Test
    void unMaillonPeutTraiterEnRefusantEtLOrdreLuiDonneLaPriorite() {
        for (var chain : BOTH_FORMS) {
            assertThat(chain.handle(request(3_000, -1))).contains(new Decision("règlement", false));
        }
    }

    @Test
    void uneDemandeQuePersonneNeTraiteRessortSansDecision() {
        for (var chain : BOTH_FORMS) {
            assertThat(chain.handle(request(150_000, 30))).isEmpty();
        }
    }

    @Test
    void lesMaillonsApresCeluiQuiDecideNeSontPasAppeles() {
        var calls = new AtomicInteger();
        Handler after = r -> {
            calls.incrementAndGet();
            return Optional.empty();
        };
        Handler.firstOf(Handler.upTo(5_000, "automatique"), after).handle(request(3_000, 30));
        assertThat(calls).hasValue(0);
    }

    @Test
    void unMaillonLargePlaceTropTotMasqueLesSuivants() {
        var wrongOrder =
                Handler.firstOf(Handler.upTo(20_000, "support"), Handler.upTo(5_000, "automatique"));
        assertThat(wrongOrder.handle(request(3_000, 30))).contains(new Decision("support", true));
    }

    @Test
    void unDernierMaillonQuiAccepteToutGarantitUneReponse() {
        var complete = Handler.firstOf(DECIDE, r -> Optional.of(new Decision("responsable", false)));
        assertThat(complete.handle(request(150_000, 30))).contains(new Decision("responsable", false));
    }

    @Test
    void unMiddlewareCoupeLaChaineEnNAppelantPasNext() {
        var calls = new AtomicInteger();
        var chain = Middleware.pipeline(List.of(rejectDuplicates()), r -> {
            calls.incrementAndGet();
            return DECIDE.handle(r);
        });
        chain.handle(request(3_000, 30));
        assertThat(chain.handle(request(3_000, 30))).contains(new Decision("doublon", false));
        assertThat(calls).hasValue(1);
    }

    @Test
    void lOrdreCompteLAuditPlaceApresLeControleNeVoitPasLesDoublons() {
        var outside = new ArrayList<String>();
        var inside = new ArrayList<String>();
        var first = Middleware.pipeline(List.of(audit(outside), rejectDuplicates()), DECIDE);
        var second = Middleware.pipeline(List.of(rejectDuplicates(), audit(inside)), DECIDE);
        for (var chain : List.of(first, second)) {
            chain.handle(request(3_000, 30));
            chain.handle(request(3_000, 30));
        }
        assertThat(outside).containsExactly("→ o-1", "← automatique", "→ o-1", "← doublon");
        assertThat(inside).containsExactly("→ o-1", "← automatique");
    }
}
