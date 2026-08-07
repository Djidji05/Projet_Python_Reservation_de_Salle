import React from "react";
import "../globals.css";

export const metadata = {
  title: "Gestion des Salles et Réservations",
  description: "Application web pour gérer vos salles et réservations.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body className="bg-[#f4f7fb] text-slate-900 min-h-screen flex font-sans">
        {/* Left Navbar (Vide comme demandé) */}
        <aside className="w-64 bg-[#2b3648] text-white flex-shrink-0 flex flex-col shadow-lg z-10">
          <div className="h-16 flex items-center px-6 bg-white text-[#2b3648] font-bold text-2xl border-b border-slate-200 shadow-sm">
            {/* Espace logo */}
          </div>
          <div className="p-4">
             {/* Le contenu du navbar est laissé vide */}
          </div>
        </aside>

        {/* Contenu principal */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header (Vide comme demandé) */}
          <header className="h-16 bg-white flex items-center px-6 shadow-sm z-0">
             {/* Le contenu du header est laissé vide */}
          </header>

          {/* Zone de contenu des pages */}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}
