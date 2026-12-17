// Généré depuis la fiche app/styles/clean (bloc « register-user.test.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { expect, test } from "vitest";
import { EmailAlreadyUsed, RegisterUser } from "./application/register-user";

test('refuse un e-mail déjà utilisé', async () => {
  const users = { existsByEmail: async () => true, save: async () => {} };
  const hasher = { hash: async (p: string) => `hash(${p})` };
  const registerUser = new RegisterUser(users, hasher);

  await expect(registerUser.execute({ email: 'ada@example.com', password: 'x' }))
    .rejects.toThrow(EmailAlreadyUsed);
});
