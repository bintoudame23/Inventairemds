export const ETATS = ["Neuf", "Bon", "Usé", "En réparation", "Hors service"] as const;
export type Etat = (typeof ETATS)[number];

export interface Materiel {
  id: string;
  nom: string;
  categorie: string;
  reference: string;
  quantite: number;
  etat: Etat;
  localisation: string;
  dateAcquisition: string; // AAAA-MM-JJ
  valeur: number; // valeur unitaire en FCFA
  observations: string;
  createdAt: string;
}

export type MaterielInput = Omit<Materiel, "id" | "createdAt">;
