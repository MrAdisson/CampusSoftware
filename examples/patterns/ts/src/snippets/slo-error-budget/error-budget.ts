// Généré depuis la fiche system/ops/slo-error-budget (bloc « error-budget.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Counts = { good: number; total: number };

/** Ce qui est permis, et la part qu'il en reste (négative si l'objectif est manqué). */
export function errorBudget(target: number, { good, total }: Counts) {
  const allowed = total * (1 - target);
  return { allowed, remaining: 1 - (total - good) / allowed };
}

/** 1 : le budget sera vide pile à la fin de la fenêtre. 10 : dix fois plus tôt. */
export function burnRate(target: number, { good, total }: Counts): number {
  return total === 0 ? 0 : (1 - good / total) / (1 - target);
}

// Réglages de départ conseillés par Google, pour un objectif sur 30 jours
const RULES = [
  { long: "1h", short: "5m", rate: 14.4, action: "wake-someone" }, // 2 % du budget
  { long: "6h", short: "30m", rate: 6, action: "wake-someone" }, // 5 % du budget
  { long: "3d", short: "6h", rate: 1, action: "open-ticket" }, // 10 % du budget
] as const;

export type Window = "5m" | "30m" | "1h" | "6h" | "3d";

export function alertFor(target: number, recent: Record<Window, Counts>) {
  const burning = (window: Window, rate: number) => burnRate(target, recent[window]) > rate;
  const rule = RULES.find((r) => burning(r.long, r.rate) && burning(r.short, r.rate));
  return rule?.action ?? "none";
}
