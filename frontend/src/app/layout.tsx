import type { Metadata } from "next";
import Link from "next/link";
import { Montserrat } from "next/font/google";
import "@/components/globals.css";

// Configuration de la police Montserrat
const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ResaSalle - Gestion & Réservation de Salles",
  description: "Application de réservation de salles par créneaux horaires",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full">
      {/* Ajout de bg-bauhaus-pattern directement sur le body */}
      <body className={`${montserrat.className} bg-bauhaus-pattern min-h-full text-[#1c2b22] antialiased`}>
        <div className="min-h-full flex flex-col">
          {/* BARRE DE NAVIGATION */}
          <header className="sticky top-0 z-50 border-b border-[#D3DFDA] bg-white/85 backdrop-blur-xl shadow-sm">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
              <Link href="/" className="flex items-center gap-3">
                <div className="bg-[#2E5A44] p-3 text-white shadow-md rounded-none">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#4A7A60]">ResaSalle</p>
                  <h1 className="text-xl font-extrabold tracking-tight text-[#1c2b22]">Gestion & Réservation</h1>
                </div>
              </Link>

              <nav className="hidden items-center gap-2 md:flex">
                <Link href="/" className="px-4 py-2 text-sm font-bold text-[#2E5A44] hover:bg-[#E2EAE5] transition rounded-none">
                  Accueil
                </Link>
                <Link href="/salles" className="px-4 py-2 text-sm font-bold text-[#2E5A44] hover:bg-[#E2EAE5] transition rounded-none">
                  Salles
                </Link>
                <Link href="/calendrier" className="px-4 py-2 text-sm font-bold text-[#2E5A44] hover:bg-[#E2EAE5] transition rounded-none">
                  Calendrier
                </Link>
                <Link href="/reservations" className="px-4 py-2 text-sm font-bold text-[#2E5A44] hover:bg-[#E2EAE5] transition rounded-none">
                  Réservations
                </Link>
              </nav>
            </div>
          </header>

          {/* CONTENU PRINCIPAL */}
          <main className="flex-1">
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
              <div className="glass-card p-6 sm:p-8 rounded-none border-t-4 border-t-[#2E5A44] shadow-lg">
                {children}
              </div>
            </div>
          </main>

          {/* FOOTER */}
          <footer className="border-t border-[#D3DFDA] bg-white/90 backdrop-blur-md text-[#2E5A44]">
            <div className="mx-auto max-w-7xl px-4 py-6 text-center sm:px-6 lg:px-8">
              <p className="text-sm">
                © {new Date().getFullYear()} <span className="font-bold text-[#2E5A44]">ResaSalle</span>. Tous droits réservés.
              </p>
            </div>
          </footer>

        </div>
      </body>
    </html>
  );
}