"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ETATS, type Etat, type Materiel, type MaterielInput } from "@/types";

const EMPTY: MaterielInput = {
  nom: "",
  categorie: "",
  reference: "",
  quantite: 1,
  etat: "Bon",
  localisation: "",
  dateAcquisition: "",
  valeur: 0,
  observations: "",
};

const ETAT_STYLE: Record<Etat, { bar: string; dot: string; badge: string }> = {
  Neuf: { bar: "bg-emerald-500", dot: "bg-emerald-500", badge: "bg-emerald-50 text-emerald-800 ring-emerald-200" },
  Bon: { bar: "bg-forest", dot: "bg-forest", badge: "bg-forest-soft text-forest-dark ring-forest/20" },
  Usé: { bar: "bg-amber-400", dot: "bg-amber-400", badge: "bg-amber-50 text-amber-800 ring-amber-200" },
  "En réparation": { bar: "bg-orange-500", dot: "bg-orange-500", badge: "bg-orange-50 text-orange-800 ring-orange-200" },
  "Hors service": { bar: "bg-red-600", dot: "bg-red-600", badge: "bg-red-50 text-red-800 ring-red-200" },
};

const nombre = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
const fcfa = (n: number) => `${nombre(n)} FCFA`;

const fieldClass =
  "w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20";

/* ---------- petites icônes ---------- */
function Icon({ d, className = "h-4 w-4" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const P = {
  search: "M21 21l-4.3-4.3M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z",
  plus: "M12 5v14M5 12h14",
  download: "M12 4v11m0 0l-4-4m4 4l4-4M5 20h14",
  pencil: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 001 1h8a1 1 0 001-1l1-12M9 7V4h6v3",
  box: "M3 8l9-5 9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8",
  close: "M6 6l12 12M18 6L6 18",
};

function Field({
  label,
  required,
  className = "",
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm font-medium text-ink">
        {label}
        {required && <span className="text-red-600"> *</span>}
      </span>
      {children}
    </label>
  );
}

export default function InventoryClient() {
  const [items, setItems] = useState<Materiel[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [filtreEtat, setFiltreEtat] = useState<Etat | "Tous">("Tous");

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Materiel | null>(null);
  const [form, setForm] = useState<MaterielInput>(EMPTY);
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<Materiel | null>(null);
  const [deleting, setDeleting] = useState(false);

  const flash = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/materiels", { cache: "no-store" });
      if (!res.ok) throw new Error();
      setItems(await res.json());
    } catch {
      setError("Impossible de charger l'inventaire. Vérifiez la connexion Appwrite.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!open && !toDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setToDelete(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, toDelete]);

  const parEtat = useMemo(
    () => ETATS.map((etat) => ({ etat, count: items.filter((m) => m.etat === etat).length })),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((m) => {
      if (filtreEtat !== "Tous" && m.etat !== filtreEtat) return false;
      if (!q) return true;
      return [m.nom, m.categorie, m.reference, m.localisation].some((v) => v.toLowerCase().includes(q));
    });
  }, [items, query, filtreEtat]);

  const totalQuantite = items.reduce((s, m) => s + m.quantite, 0);
  const totalValeur = items.reduce((s, m) => s + m.quantite * m.valeur, 0);

  function openNew() {
    setEditing(null);
    setForm(EMPTY);
    setOpen(true);
  }

  function openEdit(m: Materiel) {
    setEditing(m);
    const { id: _id, createdAt: _c, ...rest } = m;
    setForm(rest);
    setOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(editing ? `/api/materiels/${editing.id}` : "/api/materiels", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setOpen(false);
      flash(editing ? "Matériel modifié" : "Matériel ajouté");
      await load();
    } catch {
      setError("Enregistrement impossible. Vérifiez les champs et réessayez.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/materiels/${toDelete.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      setItems((prev) => prev.filter((x) => x.id !== toDelete.id));
      flash("Matériel supprimé");
    } catch {
      setError("Suppression impossible.");
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  const set = <K extends keyof MaterielInput>(k: K, v: MaterielInput[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="space-y-6">
      {/* En-tête de page */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Matériel de travaux</h2>
          <p className="mt-1 text-sm text-ink/60">
            {loading ? "Chargement…" : `${items.length} article${items.length > 1 ? "s" : ""} référencé${items.length > 1 ? "s" : ""}`}
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/export"
            download
            className="inline-flex items-center gap-2 rounded-md border border-forest bg-white px-4 py-2 text-sm font-medium text-forest hover:bg-forest-soft"
          >
            <Icon d={P.download} /> Exporter en Excel
          </a>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-md bg-forest px-4 py-2 text-sm font-medium text-white hover:bg-forest-dark"
          >
            <Icon d={P.plus} /> Ajouter du matériel
          </button>
        </div>
      </div>

      {/* Bandeau de synthèse */}
      <section className="rounded-lg border border-line bg-white">
        <div className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4">
            <p className="text-sm text-ink/60">Quantité totale</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-ink">{nombre(totalQuantite)}</p>
          </div>
          <div className="px-5 py-4">
            <p className="text-sm text-ink/60">Valeur du stock</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-ink">
              {nombre(totalValeur)} <span className="text-base font-medium text-ink/60">FCFA</span>
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="text-sm text-ink/60">Hors service</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums text-red-700">
              {parEtat.find((p) => p.etat === "Hors service")?.count ?? 0}
            </p>
          </div>
        </div>
        <div className="border-t border-line px-5 py-4">
          <p className="mb-2 text-sm text-ink/60">État du parc</p>
          {items.length === 0 ? (
            <div className="h-2.5 rounded-full bg-line" />
          ) : (
            <div className="flex h-2.5 overflow-hidden rounded-full bg-line">
              {parEtat
                .filter((p) => p.count > 0)
                .map((p) => (
                  <div
                    key={p.etat}
                    className={ETAT_STYLE[p.etat].bar}
                    style={{ width: `${(p.count / items.length) * 100}%` }}
                    title={`${p.etat} : ${p.count}`}
                  />
                ))}
            </div>
          )}
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/70">
            {parEtat.map((p) => (
              <li key={p.etat} className="inline-flex items-center gap-2">
                <span className={`h-2.5 w-2.5 rounded-full ${ETAT_STYLE[p.etat].dot}`} />
                {p.etat} <span className="tabular-nums font-medium text-ink">{p.count}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Recherche et filtres */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-80">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40">
            <Icon d={P.search} />
          </span>
          <input
            className={`${fieldClass} pl-9`}
            placeholder="Nom, catégorie, référence, lieu…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Rechercher dans l'inventaire"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer par état">
          {(["Tous", ...ETATS] as const).map((e) => {
            const active = filtreEtat === e;
            return (
              <button
                key={e}
                onClick={() => setFiltreEtat(e)}
                aria-pressed={active}
                className={`rounded-full border px-3 py-1 text-sm ${
                  active ? "border-forest bg-forest text-white" : "border-line bg-white text-ink/70 hover:border-forest/50"
                }`}
              >
                {e}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      {/* Tableau */}
      <div className="overflow-x-auto rounded-lg border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-forest-soft text-forest-dark">
            <tr>
              <th className="px-4 py-3 font-semibold">Matériel</th>
              <th className="hidden px-4 py-3 font-semibold md:table-cell">Catégorie</th>
              <th className="hidden px-4 py-3 font-semibold lg:table-cell">Localisation</th>
              <th className="px-4 py-3 font-semibold">État</th>
              <th className="px-4 py-3 text-right font-semibold">Qté</th>
              <th className="hidden px-4 py-3 text-right font-semibold sm:table-cell">Valeur totale</th>
              <th className="px-4 py-3">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td colSpan={7} className="px-4 py-4">
                    <div className="h-4 w-full animate-pulse rounded bg-line/70" />
                  </td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-14 text-center">
                  <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-forest-soft text-forest">
                    <Icon d={P.box} className="h-6 w-6" />
                  </div>
                  {items.length === 0 ? (
                    <>
                      <p className="font-medium text-ink">Aucun matériel enregistré</p>
                      <p className="mt-1 text-sm text-ink/60">Ajoutez votre premier article pour démarrer l'inventaire.</p>
                      <button onClick={openNew} className="mt-4 rounded-md bg-forest px-4 py-2 text-sm font-medium text-white hover:bg-forest-dark">
                        Ajouter du matériel
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="font-medium text-ink">Aucun résultat</p>
                      <p className="mt-1 text-sm text-ink/60">Modifiez la recherche ou le filtre d'état.</p>
                    </>
                  )}
                </td>
              </tr>
            ) : (
              filtered.map((m) => (
                <tr key={m.id} className="hover:bg-paper">
                  <td className="px-4 py-3">
                    <p className="font-medium text-ink">{m.nom}</p>
                    {m.reference && <p className="text-xs text-ink/50">Réf. {m.reference}</p>}
                  </td>
                  <td className="hidden px-4 py-3 text-ink/80 md:table-cell">{m.categorie || "—"}</td>
                  <td className="hidden px-4 py-3 text-ink/80 lg:table-cell">{m.localisation || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ETAT_STYLE[m.etat].badge}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${ETAT_STYLE[m.etat].dot}`} />
                      {m.etat}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums">{m.quantite}</td>
                  <td className="hidden whitespace-nowrap px-4 py-3 text-right sm:table-cell">
                    <p className="tabular-nums font-medium">{fcfa(m.quantite * m.valeur)}</p>
                    <p className="text-xs tabular-nums text-ink/50">{fcfa(m.valeur)} l'unité</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button
                      onClick={() => openEdit(m)}
                      className="rounded-md p-2 text-ink/60 hover:bg-forest-soft hover:text-forest"
                      aria-label={`Modifier ${m.nom}`}
                      title="Modifier"
                    >
                      <Icon d={P.pencil} />
                    </button>
                    <button
                      onClick={() => setToDelete(m)}
                      className="rounded-md p-2 text-ink/60 hover:bg-red-50 hover:text-red-700"
                      aria-label={`Supprimer ${m.nom}`}
                      title="Supprimer"
                    >
                      <Icon d={P.trash} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Formulaire */}
      {open && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-ink/50 p-4" role="dialog" aria-modal="true" aria-labelledby="form-title">
          <form onSubmit={save} className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <h2 id="form-title" className="text-lg font-semibold">
                {editing ? "Modifier le matériel" : "Ajouter du matériel"}
              </h2>
              <button type="button" onClick={() => setOpen(false)} className="rounded-md p-1.5 text-ink/60 hover:bg-paper" aria-label="Fermer">
                <Icon d={P.close} className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto px-6 py-5">
              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-forest-dark">Identification</legend>
                <Field label="Nom" required className="sm:col-span-2">
                  <input autoFocus required className={fieldClass} value={form.nom} onChange={(e) => set("nom", e.target.value)} placeholder="Ex. Bétonnière 350 L" />
                </Field>
                <Field label="Catégorie">
                  <input className={fieldClass} value={form.categorie} onChange={(e) => set("categorie", e.target.value)} placeholder="Outillage, engin, sécurité…" />
                </Field>
                <Field label="Référence">
                  <input className={fieldClass} value={form.reference} onChange={(e) => set("reference", e.target.value)} />
                </Field>
              </fieldset>

              <fieldset className="grid gap-4 sm:grid-cols-3">
                <legend className="mb-3 text-sm font-semibold text-forest-dark">Stock</legend>
                <Field label="Quantité" required>
                  <input required type="number" min={0} step={1} className={fieldClass} value={form.quantite} onChange={(e) => set("quantite", Number(e.target.value))} />
                </Field>
                <Field label="État">
                  <select className={fieldClass} value={form.etat} onChange={(e) => set("etat", e.target.value as Etat)}>
                    {ETATS.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Localisation">
                  <input className={fieldClass} value={form.localisation} onChange={(e) => set("localisation", e.target.value)} placeholder="Dépôt, chantier…" />
                </Field>
              </fieldset>

              <fieldset className="grid gap-4 sm:grid-cols-2">
                <legend className="mb-3 text-sm font-semibold text-forest-dark">Acquisition</legend>
                <Field label="Date d'acquisition">
                  <input type="date" className={fieldClass} value={form.dateAcquisition} onChange={(e) => set("dateAcquisition", e.target.value)} />
                </Field>
                <Field label="Valeur unitaire (FCFA)">
                  <input type="number" min={0} step="any" className={fieldClass} value={form.valeur} onChange={(e) => set("valeur", Number(e.target.value))} />
                </Field>
                <Field label="Observations" className="sm:col-span-2">
                  <textarea rows={3} className={fieldClass} value={form.observations} onChange={(e) => set("observations", e.target.value)} />
                </Field>
              </fieldset>
            </div>

            <div className="flex justify-end gap-2 border-t border-line bg-paper px-6 py-4">
              <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-line bg-white px-4 py-2 text-sm hover:bg-white/60">
                Annuler
              </button>
              <button disabled={saving} className="rounded-md bg-forest px-5 py-2 text-sm font-medium text-white hover:bg-forest-dark disabled:opacity-60">
                {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirmation de suppression */}
      {toDelete && (
        <div className="fixed inset-0 z-30 grid place-items-center bg-ink/50 p-4" role="alertdialog" aria-modal="true" aria-labelledby="del-title">
          <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl">
            <h2 id="del-title" className="text-lg font-semibold">
              Supprimer ce matériel ?
            </h2>
            <p className="mt-2 text-sm text-ink/70">
              « {toDelete.nom} » sera retiré de l'inventaire. Cette action est définitive.
            </p>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setToDelete(null)} className="rounded-md border border-line px-4 py-2 text-sm hover:bg-paper">
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-60"
              >
                {deleting ? "Suppression…" : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Notification */}
      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-40 -translate-x-1/2 rounded-md bg-forest-dark px-4 py-2.5 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}