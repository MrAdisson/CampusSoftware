// Généré depuis la fiche system/security/federated-identity (bloc « id-token.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import type { Pending, Provider } from "./login";

export type Claims = {
  iss: string;
  sub: string;
  aud: string | string[];
  exp: number; // en secondes depuis 1970
  nonce?: string;
};

/** À appeler après la vérification de la signature. Refuse, ou dit qui est là. */
export function identify(
  claims: Claims,
  provider: Provider,
  pending: Pending,
  now: Date,
): { issuer: string; subject: string } {
  if (claims.iss !== provider.issuer) throw new Error("émis par un autre fournisseur");
  const audience = [claims.aud].flat();
  if (audience.length !== 1 || audience[0] !== provider.clientId) {
    throw new Error("destiné à une autre application");
  }
  if (now.getTime() >= claims.exp * 1000) throw new Error("expiré");
  if (claims.nonce !== pending.nonce) throw new Error("émis pour une autre connexion");
  return { issuer: claims.iss, subject: claims.sub };
}
