import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { COLLECTION_ID, DB_ID, ID, databases } from "@/lib/appwrite";
import { listAllMateriels, parseInput, toMateriel } from "@/lib/materiels";

export const dynamic = "force-dynamic";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  try {
    return NextResponse.json(await listAllMateriels());
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Lecture impossible" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const data = parseInput(await req.json().catch(() => null));
  if (!data) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  try {
    const doc = await databases.createDocument(DB_ID, COLLECTION_ID, ID.unique(), data);
    return NextResponse.json(toMateriel(doc), { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Création impossible" }, { status: 500 });
  }
}
