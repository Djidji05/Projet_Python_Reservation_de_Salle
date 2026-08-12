"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

export default function ConnexionPage() {
  const router = useRouter();
  const { login, isAuthenticated, user, logout } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nom, setNom] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !password) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      login(email, nom || undefined);
      setLoading(false);
      router.push("/");
    }, 600);
  };

  const handleDemoLogin = (demoRole: string, demoEmail: string, demoNom: string) => {
    setLoading(true);
    setTimeout(() => {
      login(demoEmail, demoNom);
      setLoading(false);
      router.push("/");
    }, 400);
  };

  if (isAuthenticated && user) {
    return (
      <div className="max-w-xl mx-auto space-y-6 text-center py-8">
        <div className="glass-card p-8 border-t-4 border-t-[#2E5A44] shadow-xl">
          <div className="w-16 h-16 bg-[#2E5A44] text-white rounded-none flex items-center justify-center font-bold text-2xl mx-auto mb-4 border-2 border-[#4A7A60]">
            {user.nom.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-3xl font-extrabold text-[#1c2b22]">Vous êtes connecté !</h1>
          <p className="mt-2 text-sm text-[#4a5e52]">
            Bienvenue <span className="font-bold text-[#2E5A44]">{user.nom}</span> ({user.email})
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/" className="btn-primary flex items-center justify-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Tableau de bord
            </Link>
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2 transition flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto space-y-6">
      {/* HEADER PAGE DE CONNEXION */}
      <div className="text-center">
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#4A7A60]">
          Espace Sécurisé
        </p>
        <h1 className="mt-1 text-3xl font-extrabold text-[#1c2b22]">
          Connexion à ResaSalle
        </h1>
        <p className="mt-1 text-sm text-[#4a5e52]">
          Accédez à la gestion et réservation de vos salles de réunion
        </p>
      </div>

      {/* CARTE FORMULAIRE */}
      <div className="glass-card p-6 sm:p-8 shadow-xl border-t-4 border-t-[#2E5A44]">
        {error && (
          <div className="mb-5 bg-red-50 border-l-4 border-l-red-600 p-4 text-xs font-bold text-red-700 flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="nom">
              Nom complet
            </label>
            <input
              id="nom"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="ex: Jean Dupont"
              className="w-full border border-[#D3DFDA] bg-white px-3.5 py-2.5 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="email">
              Adresse Email *
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.email@etudiant.fr"
              className="w-full border border-[#D3DFDA] bg-white px-3.5 py-2.5 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60]" htmlFor="password">
                Mot de passe *
              </label>
              <a href="#" className="text-[11px] font-bold text-[#C86D3B] hover:underline">
                Mot de passe oublié ?
              </a>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-[#D3DFDA] bg-white px-3.5 py-2.5 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 text-[#2E5A44] border-[#D3DFDA] rounded-none focus:ring-0 cursor-pointer"
              />
              <span className="text-xs font-semibold text-[#1c2b22]">Se souvenir de moi</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-3 text-center font-bold flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span>Connexion en cours...</span>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                </svg>
                Se connecter
              </>
            )}
          </button>
        </form>

        {/* DEMO FAST LOGIN */}
        <div className="mt-6 pt-5 border-t border-[#D3DFDA] text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-3">
            Connexion Rapide Démo
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => handleDemoLogin("Admin", "admin@resasalle.fr", "Jean Dupont")}
              className="px-3 py-2 bg-[#E2EAE5] text-[#2E5A44] text-xs font-bold hover:bg-[#2E5A44] hover:text-white transition border border-[#2E5A44]/20"
            >
              👨‍💼 Prof. Jean Dupont
            </button>
            <button
              onClick={() => handleDemoLogin("Étudiant", "etudiant@resasalle.fr", "Alice Martin")}
              className="px-3 py-2 bg-[#E2EAE5] text-[#2E5A44] text-xs font-bold hover:bg-[#2E5A44] hover:text-white transition border border-[#2E5A44]/20"
            >
              👩‍🎓 Alice Martin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
