// Généré depuis la fiche app/styles/clean (bloc « application/register-user.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { User } from '../domain/user';

// Déclarés ici, implémentés dans les adaptateurs
export interface UserGateway {
  existsByEmail(email: string): Promise<boolean>;
  save(user: User): Promise<void>;
}
export interface PasswordHasher {
  hash(plain: string): Promise<string>;
}

export class EmailAlreadyUsed extends Error {}

export class RegisterUser {
  constructor(private users: UserGateway, private hasher: PasswordHasher) {}

  async execute(req: { email: string; password: string }) {
    if (await this.users.existsByEmail(req.email)) throw new EmailAlreadyUsed(req.email);
    const user = User.register(req.email, await this.hasher.hash(req.password));
    await this.users.save(user);
    return { email: user.email }; // une structure simple, pas l'entité
  }
}
