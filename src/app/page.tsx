import { UserButton } from "@clerk/nextjs";
import InventoryClient from "@/components/InventoryClient";

export default function Home() {
  return (
    <>
      <header className="bg-forest-dark text-white border-b-4 border-ochre">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold leading-tight">Inventaire du matériel de travaux</h1>
            <p className="text-sm text-white/70">Outils, engins et équipements de chantier</p>
          </div>
          <UserButton />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <InventoryClient />
      </main>
    </>
  );
}
