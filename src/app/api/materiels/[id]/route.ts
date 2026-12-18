import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { COLLECTION_ID, DB_ID, databases } from "@/lib/appwrite";
import { parseInput, toMateriel } from "@/lib/materiels";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const data = parseInput(await req.json().catch(() => null));
  if (!data) return NextResponse.json({ error: "Données invalides" }, { status: 400 });

  try {
    const { id } = await params;
    const doc = await databases.updateDocument(DB_ID, COLLECTION_ID, id, data);
    return NextResponse.json(toMateriel(doc));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Modification impossible" }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  try {
    const { id } = await params;
    await databases.deleteDocument(DB_ID, COLLECTION_ID, id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Suppression impossible" }, { status: 500 });
  }
}
