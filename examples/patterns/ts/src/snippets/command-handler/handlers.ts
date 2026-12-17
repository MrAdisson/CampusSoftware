// Généré depuis la fiche patterns/modern/command-handler (bloc « handlers.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
export type CancelBooking = { type: "CancelBooking"; bookingId: string; reason: string };
export type RescheduleBooking = {
  type: "RescheduleBooking";
  bookingId: string;
  checkIn: string;
  checkOut: string;
};
export type Command = CancelBooking | RescheduleBooking;

type Handler<C> = (command: C) => Promise<void>;
type Handlers = { [K in Command["type"]]: Handler<Extract<Command, { type: K }>> };
type Middleware = (command: Command, next: () => Promise<void>) => Promise<void>;

export function createDispatcher(handlers: Handlers, middlewares: Middleware[] = []) {
  return async function dispatch(command: Command): Promise<void> {
    const handle = handlers[command.type] as Handler<Command>;
    const run = middlewares.reduceRight<() => Promise<void>>(
      (next, middleware) => () => middleware(command, next),
      () => handle(command),
    );
    await run();
  };
}
