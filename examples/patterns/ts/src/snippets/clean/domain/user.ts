// Généré depuis la fiche app/styles/clean (bloc « domain/user.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export class User {
  private constructor(readonly email: string, readonly passwordHash: string) {}

  static register(email: string, passwordHash: string): User {
    if (!/^[^@\s]+@[^@\s]+$/.test(email)) throw new Error('E-mail invalide');
    return new User(email, passwordHash);
  }
}
