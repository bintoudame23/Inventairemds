import type { Models } from "node-appwrite";
import { COLLECTION_ID, DB_ID, Query, databases } from "./appwrite";
import { ETATS, type Etat, type Materiel, type MaterielInput } from "@/types";

export function toMateriel(doc: Models.Document): Materiel {
  return {
    id: doc.$id,
    nom: doc.nom ?? "",
    categorie: doc.categorie ?? "",
    reference: doc.reference ?? "",
    quantite: Number(doc.quantite ?? 0),
    etat: (doc.etat ?? "Bon") as Etat,
    localisation: doc.localisation ?? "",
    dateAcquisition: doc.dateAcquisition ?? "",
    valeur: Number(doc.valeur ?? 0),
    observations: doc.observations ?? "",
    createdAt: doc.$createdAt,
  };
}

/** Valide et nettoie le corps d'une requête. Retourne null si invalide. */
export function parseInput(body: unknown): MaterielInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

  const nom = str(b.nom, 255);
  const quantite = Number(b.quantite);
  const valeur = Number(b.valeur ?? 0);
  const etat = str(b.etat, 30) as Etat;

  if (!nom) return null;
  if (!Number.isInteger(quantite) || quantite < 0) return null;
  if (!Number.isFinite(valeur) || valeur < 0) return null;
  if (!ETATS.includes(etat)) return null;

  return {
    nom,
    categorie: str(b.categorie, 100),
    reference: str(b.reference, 100),
    quantite,
    etat,
    localisation: str(b.localisation, 255),
    dateAcquisition: str(b.dateAcquisition, 20),
    valeur,
    observations: str(b.observations, 1000),
  };
}

/** Récupère TOUS les documents (Appwrite limite chaque requête à 100). */
export async function listAllMateriels(): Promise<Materiel[]> {
  const all: Materiel[] = [];
  const limit = 100;
  let offset = 0;
  while (true) {
    const res = await databases.listDocuments(DB_ID, COLLECTION_ID, [
      Query.limit(limit),
      Query.offset(offset),
      Query.orderDesc("$createdAt"),
    ]);
    all.push(...res.documents.map(toMateriel));
    if (res.documents.length < limit) break;
    offset += limit;
  }
  return all;
}
