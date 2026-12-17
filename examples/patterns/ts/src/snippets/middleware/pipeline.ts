// Généré depuis la fiche patterns/modern/middleware (bloc « pipeline.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Req = { path: string; token?: string };
export type Res = { status: number; body: string };
export type Middleware = (req: Req, next: () => Promise<Res>) => Promise<Res>;

export function pipeline(middlewares: Middleware[], handler: (req: Req) => Promise<Res>) {
  return (req: Req): Promise<Res> => {
    const run = (i: number): Promise<Res> => {
      const middleware = middlewares[i];
      return middleware ? middleware(req, () => run(i + 1)) : handler(req);
    };
    return run(0);
  };
}

export const timing =
  (record: (path: string, ms: number) => void, now: () => number): Middleware =>
  async (req, next) => {
    const start = now();
    const res = await next(); // tout le reste s'exécute ici
    record(req.path, now() - start);
    return res;
  };

export const requireToken =
  (valid: string): Middleware =>
  async (req, next) =>
    req.token === valid ? next() : { status: 401, body: "connexion requise" };

export const cache = (): Middleware => {
  const stored = new Map<string, Res>();
  return async (req, next) => {
    const hit = stored.get(req.path);
    if (hit) return hit; // court-circuit
    const res = await next();
    if (res.status === 200) stored.set(req.path, res);
    return res;
  };
};
