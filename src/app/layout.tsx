import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { frFR } from "@clerk/localizations";
import { Public_Sans } from "next/font/google";
import "./globals.css";

const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public" });

export const metadata: Metadata = {
  title: "Inventaire du matériel de travaux",
  description: "Suivi du matériel de chantier : ajout, modification et export Excel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider localization={frFR}>
      <html lang="fr">
        <body className={`${publicSans.variable} font-sans`}>{children}</body>
      </html>
    </ClerkProvider>
  );
}
