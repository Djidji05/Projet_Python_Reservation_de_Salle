import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "@/components/globals.css";
import { AuthProvider } from "@/context/AuthContext";
import Sidebar from "@/components/Sidebar";
import Navbar from "@/components/Navbar";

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
      <body className={`${montserrat.className} bg-bauhaus-pattern min-h-full text-[#1c2b22] antialiased`}>
        <AuthProvider>
          <div className="min-h-full flex flex-col">
            
            {/* SIDEBAR DE NAVIGATION (Fixée à gauche, incluant les liens du navbar) */}
            <Sidebar />

            {/* CONTENU PRINCIPAL AVEC DECALAGE DE LA SIDEBAR SUR DESKTOP (lg:pl-64) */}
            <div className="lg:pl-64 flex-1 flex flex-col min-h-screen">
              
              {/* NAVBAR CLASSIQUE (En haut de la zone de contenu) */}
              <Navbar />

              {/* CONTENU DE LA PAGE */}
              <main className="flex-1">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                  <div className="glass-card p-6 sm:p-8 rounded-none border-t-4 border-t-[#2E5A44] shadow-lg">
                    {children}
                  </div>
                </div>
              </main>

              {/* FOOTER */}
              <footer className="border-t border-[#D3DFDA] bg-white/90 backdrop-blur-md text-[#2E5A44] mt-auto">
                <div className="mx-auto max-w-7xl px-4 py-6 text-center sm:px-6 lg:px-8">
                  <p className="text-sm">
                    © {new Date().getFullYear()} <span className="font-bold text-[#2E5A44]">ResaSalle</span>. Tous droits réservés.
                  </p>
                </div>
              </footer>
            </div>
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}