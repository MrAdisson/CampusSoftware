// Généré depuis la fiche app/styles/mvc (bloc « login-presenter.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export interface LoginView {
  showError(message: string): void;
  goToHome(): void;
}

export interface AuthService {
  login(email: string, password: string): Promise<boolean>;
}

export class LoginPresenter {
  constructor(private view: LoginView, private auth: AuthService) {}

  async submit(email: string, password: string) {
    if (!email.includes('@')) return this.view.showError('E-mail invalide');
    if (await this.auth.login(email, password)) this.view.goToHome();
    else this.view.showError('Identifiants incorrects');
  }
}
