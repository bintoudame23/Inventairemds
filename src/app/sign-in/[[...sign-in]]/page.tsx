import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="min-h-screen grid place-items-center px-4">
      <div className="flex flex-col items-center gap-6">
        <div className="text-center">
          <h1 className="text-2xl font-semibold text-forest-dark">Inventaire du matériel</h1>
          <p className="text-sm text-ink/70 mt-1">Connectez-vous pour accéder au stock.</p>
        </div>
        <SignIn />
      </div>
    </main>
  );
}
