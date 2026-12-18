import { auth } from "@clerk/nextjs/server";
import ExcelJS from "exceljs";
import { NextResponse } from "next/server";
import { listAllMateriels } from "@/lib/materiels";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const items = await listAllMateriels();

  const wb = new ExcelJS.Workbook();
  wb.created = new Date();
  const ws = wb.addWorksheet("Inventaire matériel", {
    views: [{ state: "frozen", ySplit: 1 }],
  });

  ws.columns = [
    { header: "Nom", key: "nom", width: 32 },
    { header: "Catégorie", key: "categorie", width: 20 },
    { header: "Référence", key: "reference", width: 18 },
    { header: "Quantité", key: "quantite", width: 11 },
    { header: "État", key: "etat", width: 15 },
    { header: "Localisation", key: "localisation", width: 24 },
    { header: "Date d'acquisition", key: "dateAcquisition", width: 18 },
    { header: "Valeur unitaire (FCFA)", key: "valeur", width: 22 },
    { header: "Valeur totale (FCFA)", key: "total", width: 22 },
    { header: "Observations", key: "observations", width: 40 },
    { header: "Ajouté le", key: "createdAt", width: 18 },
  ];

  items.forEach((m, i) => {
    const row = ws.addRow({
      ...m,
      createdAt: new Date(m.createdAt),
    });
    // La valeur totale est une formule Excel : elle se met à jour si on modifie le fichier
    row.getCell("total").value = { formula: `D${i + 2}*H${i + 2}`, result: m.quantite * m.valeur };
  });

  const header = ws.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1D5A43" } };
  header.alignment = { vertical: "middle" };
  header.height = 24;

  ws.getColumn("valeur").numFmt = "#,##0";
  ws.getColumn("total").numFmt = "#,##0";
  ws.getColumn("createdAt").numFmt = "dd/mm/yyyy";
  ws.autoFilter = { from: "A1", to: "K1" };

  const buffer = await wb.xlsx.writeBuffer();
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(buffer as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="inventaire-materiel-${date}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
