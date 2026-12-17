// Généré depuis la fiche app/styles/mvc (bloc « login-presenter.test.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { expect, test, vi } from "vitest";
import { LoginPresenter } from "./login-presenter";

test('affiche une erreur si les identifiants sont refusés', async () => {
  const view = { showError: vi.fn(), goToHome: vi.fn() };
  const presenter = new LoginPresenter(view, { login: async () => false });

  await presenter.submit('ada@example.com', 'secret');

  expect(view.showError).toHaveBeenCalledWith('Identifiants incorrects');
});
