// Généré depuis la fiche system/communication/backend-for-frontend (bloc « my-stay-screen.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
type Services = {
  booking: (id: string) => Promise<{ room: string; checkOut: string; internalNotes: string }>;
  menu: () => Promise<{ dishOfTheDay: string }>;
  points: (id: string) => Promise<number>;
};

export type MyStayScreen = {
  room: string;
  checkOut: string;
  dishOfTheDay: string | null; // null : service indisponible, l'écran masque le bloc
  points: number | null;
};

export async function myStayScreen(id: string, services: Services): Promise<MyStayScreen> {
  const [booking, menu, points] = await Promise.allSettled([
    services.booking(id),
    services.menu(),
    services.points(id),
  ]);
  if (booking.status === "rejected") throw booking.reason; // sans séjour, pas d'écran
  return {
    room: booking.value.room, // internalNotes ne part jamais vers le téléphone
    checkOut: booking.value.checkOut,
    dishOfTheDay: menu.status === "fulfilled" ? menu.value.dishOfTheDay : null,
    points: points.status === "fulfilled" ? points.value : null,
  };
}
