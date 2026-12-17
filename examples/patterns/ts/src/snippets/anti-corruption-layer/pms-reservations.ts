// Généré depuis la fiche system/communication/anti-corruption-layer (bloc « pms-reservations.ts »).
// Ne pas modifier ici : corriger la fiche, puis lancer `pnpm snippets`.
// Le modèle du PMS, tel qu'il est : il ne sort pas de ce fichier
type PmsReservation = {
  RES_NO: string;
  STAT: string;
  ARR: string;
  DEP: string;
  GUEST: string;
  AMT: string;
};

// Notre modèle
export type Reservation = {
  reference: string;
  status: "confirmed" | "cancelled" | "no-show";
  checkIn: string;
  checkOut: string;
  guest: { lastName: string; firstName: string };
  totalCents: number;
};

const STATUS: Record<string, Reservation["status"]> = {
  CNF: "confirmed",
  CXL: "cancelled",
  NS: "no-show",
};

const isoDate = (d: string) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;

export function translate(r: PmsReservation): Reservation {
  const status = STATUS[r.STAT];
  if (!status) throw new Error(`statut PMS inconnu : ${r.STAT}`);
  const [lastName = "", firstName = ""] = r.GUEST.replace(/\s+(M|MME|MLLE)$/, "").split("/");
  const [euros = "0", cents = ""] = r.AMT.split(".");
  return {
    reference: r.RES_NO,
    status,
    checkIn: isoDate(r.ARR),
    checkOut: isoDate(r.DEP),
    guest: { lastName, firstName },
    totalCents: Number(euros) * 100 + Number(cents.padEnd(2, "0")),
  };
}

export class PmsReservations {
  constructor(private readonly get: (path: string) => Promise<unknown>) {}

  async byReference(reference: string): Promise<Reservation> {
    const raw = await this.get(`/api/res?no=${encodeURIComponent(reference)}`);
    return translate(raw as PmsReservation);
  }
}
