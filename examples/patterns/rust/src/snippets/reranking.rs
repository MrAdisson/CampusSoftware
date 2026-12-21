// Généré depuis la fiche ai/rag/reranking (bloc « reranking.rs »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
#[derive(Debug, Clone, PartialEq)]
pub struct Passage {
    pub id: String,
    pub text: String,
}

#[derive(Debug)]
pub struct RerankError(pub String);

pub trait Reranker {
    /// Une note entre 0 et 1 pour chaque passage, dans le même ordre.
    fn score(&self, question: &str, passages: &[Passage]) -> Result<Vec<f64>, RerankError>;
}

#[derive(Debug, PartialEq)]
pub struct Selection {
    pub passages: Vec<Passage>,
    /// Faux si le reranker n'a pas répondu : à compter, et à surveiller.
    pub reranked: bool,
}

pub fn best_passages(
    reranker: &impl Reranker,
    question: &str,
    mut candidates: Vec<Passage>, // dans l'ordre de la recherche
    min_score: f64,
    keep: usize,
) -> Selection {
    let scores = match reranker.score(question, &candidates) {
        Ok(scores) if scores.len() == candidates.len() => scores,
        _ => {
            candidates.truncate(keep); // l'ordre de la recherche sert encore
            return Selection {
                passages: candidates,
                reranked: false,
            };
        }
    };

    let mut scored: Vec<(f64, Passage)> = scores
        .into_iter()
        .zip(candidates)
        .filter(|(score, _)| *score >= min_score)
        .collect();
    scored.sort_by(|(a, _), (b, _)| b.total_cmp(a));

    let passages = scored.into_iter().take(keep).map(|(_, p)| p).collect();
    Selection {
        passages,
        reranked: true,
    }
}
