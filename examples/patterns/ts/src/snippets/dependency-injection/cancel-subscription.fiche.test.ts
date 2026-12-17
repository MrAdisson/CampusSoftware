// Généré depuis la fiche patterns/modern/dependency-injection (bloc « cancel-subscription.test.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
import { expect, test } from "vitest";
import { CancelSubscription, type Subscription } from "./cancel-subscription";

test("résilie et prévient le client", async () => {
  const saved: Subscription[] = [];
  const sent: string[] = [];
  const cancel = new CancelSubscription(
    {
      find: async (id) => ({ id, email: "ada@example.com", status: "active" }),
      save: async (sub) => { saved.push(sub); },
    },
    { send: async (to, template) => { sent.push(`${to} ${template}`); } },
  );

  await cancel.run("sub_1");

  expect(saved).toEqual([{ id: "sub_1", email: "ada@example.com", status: "cancelled" }]);
  expect(sent).toEqual(["ada@example.com subscription-cancelled"]);
});
