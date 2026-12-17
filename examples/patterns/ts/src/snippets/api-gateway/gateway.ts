// Généré depuis la fiche system/communication/api-gateway (bloc « gateway.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type Req = { path: string; headers: Record<string, string> };
export type Res = { status: number; body?: string };
export type Route = { prefix: string; service: (req: Req) => Promise<Res>; isPublic?: boolean };

export function gateway(routes: Route[], userOf: (token?: string) => string | undefined) {
  return async (req: Req): Promise<Res> => {
    const route = routes.find((r) => req.path.startsWith(r.prefix));
    if (!route) return { status: 404 };

    // Un client peut envoyer n'importe quel en-tête : celui-ci est toujours retiré.
    const { "x-user-id": _forged, ...headers } = req.headers;
    const user = userOf(headers.authorization);
    if (!user && !route.isPublic) return { status: 401 };

    return route.service({ ...req, headers: user ? { ...headers, "x-user-id": user } : headers });
  };
}
