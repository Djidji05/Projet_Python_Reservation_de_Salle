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
      <body className="bg-slate-50 text-slate-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
