// Généré depuis la fiche system/security/federated-identity (bloc « login.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { createHash, randomBytes } from "node:crypto";

export type Provider = {
  issuer: string; // l'adresse qui identifie le fournisseur
  authorizeUrl: string;
  clientId: string; // notre application, connue du fournisseur
  redirectUri: string;
};

/** À garder dans la session, côté serveur, jusqu'au retour du navigateur. */
export type Pending = { state: string; nonce: string; verifier: string };

const random = () => randomBytes(32).toString("base64url");

export const fingerprint = (verifier: string) =>
  createHash("sha256").update(verifier).digest("base64url");

export function startLogin(provider: Provider): { url: string; pending: Pending } {
  const pending = { state: random(), nonce: random(), verifier: random() };
  const url = new URL(provider.authorizeUrl);
  url.search = new URLSearchParams({
    response_type: "code",
    client_id: provider.clientId,
    redirect_uri: provider.redirectUri,
    scope: "openid email", // « openid » demande le jeton d'identité
    state: pending.state,
    nonce: pending.nonce,
    code_challenge: fingerprint(pending.verifier), // l'empreinte, jamais le secret
    code_challenge_method: "S256",
  }).toString();
  return { url: url.href, pending };
}
