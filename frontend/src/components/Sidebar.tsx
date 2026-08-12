"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  const navItems = [
    {
      name: "Accueil",
      href: "/",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      ),
    },
    {
      name: "Salles",
      href: "/salles",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
        </svg>
      ),
    },
    {
      name: "Calendrier",
      href: "/calendrier",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      name: "Réservations",
      href: "/reservations",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
    },
    {
      name: "Connexion",
      href: "/connexion",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
        </svg>
      ),
    },
  ];

  return (
    <>
      {/* Bouton Mobile Toggle */}
      <button
        onClick={() => setIsOpenMobile(!isOpenMobile)}
        className="lg:hidden fixed bottom-5 right-5 z-50 p-3 bg-[#2E5A44] text-white shadow-xl hover:bg-[#1E3D2E] transition focus:outline-none"
        aria-label="Toggle Sidebar Menu"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d={isOpenMobile ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
        </svg>
      </button>

      {/* Overlay Mobile */}
      {isOpenMobile && (
        <div
          onClick={() => setIsOpenMobile(false)}
          className="lg:hidden fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-40 w-64 bg-[#1c2b22] text-white flex flex-col justify-between border-r border-[#2E5A44]/30 transition-transform duration-300 ease-in-out ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* TOP SECTION: LOGO & BRAND */}
        <div>
          <div className="p-6 border-b border-[#2E5A44]/40 bg-[#15221b]">
            <Link href="/" className="flex items-center gap-3 group" onClick={() => setIsOpenMobile(false)}>
              <div className="bg-[#2E5A44] p-2.5 text-white shadow-md border border-[#4A7A60]/50 group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
                </svg>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#A3C9B4]">ResaSalle</p>
                <h1 className="text-base font-extrabold tracking-tight text-white">Gestion & Salles</h1>
              </div>
            </Link>
          </div>

          {/* NAVIGATION LINKS FROM NAVBAR */}
          <nav className="p-4 space-y-1.5 mt-2">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-[#A3C9B4]/70 mb-2">
              Menu principal
            </p>
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpenMobile(false)}
                  className={`flex items-center gap-3 px-3.5 py-3 text-sm font-semibold transition border-l-4 ${
                    isActive
                      ? "bg-[#2E5A44] text-white border-[#C86D3B] shadow-sm"
                      : "text-[#D3DFDA] hover:bg-[#25392d] hover:text-white border-transparent"
                  }`}
                >
                  <span className={isActive ? "text-[#C86D3B]" : "text-[#A3C9B4]"}>{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* BOTTOM SECTION: USER PROFILE & SYSTEM STATUS */}
        <div className="p-4 border-t border-[#2E5A44]/40 bg-[#15221b]">
          {/* Badge Système */}
          <div className="mb-4 px-3 py-2 bg-[#25392d] border border-[#2E5A44]/50 flex items-center justify-between text-xs text-[#A3C9B4]">
            <span className="flex items-center gap-2 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              API Backend
            </span>
            <span className="font-bold text-white text-[10px] bg-[#2E5A44] px-1.5 py-0.5">En Ligne</span>
          </div>

          {/* User Profile Card */}
          {isAuthenticated && user ? (
            <div className="bg-[#25392d] p-3 border border-[#2E5A44] flex items-center justify-between">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <div className="w-9 h-9 bg-[#2E5A44] flex items-center justify-center font-bold text-white text-sm border border-[#A3C9B4]">
                  {user.nom.charAt(0).toUpperCase()}
                </div>
                <div className="truncate">
                  <p className="text-xs font-bold text-white truncate">{user.nom}</p>
                  <p className="text-[10px] text-[#A3C9B4] truncate">{user.email}</p>
                </div>
              </div>
              <button
                onClick={logout}
                className="p-1.5 text-[#A3C9B4] hover:text-red-400 hover:bg-[#1c2b22] transition"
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
              onClick={() => setIsOpenMobile(false)}
              className="w-full flex items-center justify-center gap-2 bg-[#2E5A44] hover:bg-[#C86D3B] text-white py-2.5 px-3 text-xs font-bold transition border border-[#A3C9B4]/30"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
              </svg>
              Se connecter
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
