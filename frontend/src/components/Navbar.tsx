"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();

  const getPageTitle = (path: string) => {
    switch (path) {
      case "/":
        return "Tableau de Bord";
      case "/salles":
        return "Gestion des Salles";
      case "/calendrier":
        return "Calendrier des Réservations";
      case "/reservations":
        return "Liste des Réservations";
      case "/connexion":
        return "Espace Connexion";
      default:
        return "ResaSalle";
    }
  };


  return (
    <header className="sticky top-0 z-30 border-b border-[#D3DFDA] bg-white/90 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        
        {/* TITRE DE PAGE ET RECHERCHE RAPIDE */}
        <div className="flex items-center gap-4">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#4A7A60]">
              Application
            </p>
            <h2 className="text-lg font-extrabold text-[#1c2b22]">
              {getPageTitle(pathname)}
            </h2>
          </div>
        </div>


        {/* ACTIONS & AUTHENTIFICATION */}
        <div className="flex items-center gap-3">
          <Link
            href="/reservations"
            className="hidden sm:flex items-center gap-1.5 bg-[#2E5A44] hover:bg-[#1E3D2E] text-white px-3.5 py-2 text-xs font-bold transition shadow-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            Réserver
          </Link>

          {/* User Auth Section */}
          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 border-l border-[#D3DFDA] pl-3">
              <div className="w-8 h-8 bg-[#2E5A44] text-white font-bold flex items-center justify-center text-xs shadow-sm">
                {user.nom.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-[#1c2b22] leading-tight">{user.nom}</p>
                <p className="text-[10px] font-semibold text-[#4A7A60] leading-tight">{user.role}</p>
              </div>
              <button
                onClick={logout}
                className="ml-1 text-xs font-bold text-red-600 hover:text-red-800 hover:bg-red-50 p-1.5 transition"
                title="Se déconnecter"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
          ) : (
            <Link
              href="/connexion"
              className="flex items-center gap-1.5 bg-[#C86D3B] hover:bg-[#b05a2b] text-white px-4 py-2 text-xs font-bold transition shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              Connexion
            </Link>
          )}
        </div>

      </div>
    </header>
  );
}
