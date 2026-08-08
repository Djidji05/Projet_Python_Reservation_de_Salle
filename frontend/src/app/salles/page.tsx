"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Salle, fetchSalles, createSalle, updateSalle, deleteSalle } from "@/lib/api";

export default function SallesPage() {
  const [salles, setSalles] = useState<Salle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [capacityFilter, setCapacityFilter] = useState<"ALL" | "SMALL" | "LARGE">("ALL");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSalle, setEditingSalle] = useState<Salle | null>(null);
  const [formData, setFormData] = useState({
    nom: "",
    capacite: 10,
    equipementsStr: "",
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadSalles = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchSalles();
      setSalles(data);
    } catch (err: any) {
      setError("Impossible de charger les salles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSalles();
  }, []);

  const handleOpenAddModal = () => {
    setEditingSalle(null);
    setFormData({ nom: "", capacite: 15, equipementsStr: "Projecteur, WiFi" });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (salle: Salle) => {
    setEditingSalle(salle);
    setFormData({
      nom: salle.nom,
      capacite: salle.capacite,
      equipementsStr: salle.equipements ? salle.equipements.join(", ") : "",
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingSalle(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.nom.trim()) {
      setFormError("Le nom de la salle est obligatoire.");
      return;
    }
    if (formData.capacite <= 0) {
      setFormError("La capacité doit être supérieure à 0.");
      return;
    }

    const equipements = formData.equipementsStr
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);

    try {
      setIsSubmitting(true);
      if (editingSalle) {
        await updateSalle(editingSalle.id, {
          nom: formData.nom.trim(),
          capacite: Number(formData.capacite),
          equipements,
        });
      } else {
        await createSalle({
          nom: formData.nom.trim(),
          capacite: Number(formData.capacite),
          equipements,
        });
      }
      handleCloseModal();
      await loadSalles();
    } catch (err: any) {
      setFormError(err.message || "Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number, nom: string) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la salle "${nom}" ?`)) {
      try {
        await deleteSalle(id);
        await loadSalles();
      } catch (err: any) {
        alert(err.message || "Erreur lors de la suppression.");
      }
    }
  };

  // Filtrage des salles
  const filteredSalles = salles.filter((salle) => {
    const matchesSearch = salle.nom.toLowerCase().includes(searchTerm.toLowerCase());
    if (capacityFilter === "SMALL") return matchesSearch && salle.capacite <= 20;
    if (capacityFilter === "LARGE") return matchesSearch && salle.capacite > 20;
    return matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Entête */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">Administration</p>
          <h1 className="mt-1 text-4xl font-extrabold text-[#1c2b22]">Gestion des Salles</h1>
          <p className="mt-1 text-sm text-[#4a5e52]">
            Créez, modifiez et gérez les salles disponibles pour les réservations.
          </p>
        </div>
        <button onClick={handleOpenAddModal} className="btn-primary flex items-center justify-center gap-2 rounded-none">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Ajouter une Salle
        </button>
      </div>

      {/* Barre de recherche et filtres */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between glass-card p-4 rounded-none">
        <div className="relative w-full max-w-xs">
          <input
            type="text"
            placeholder="Rechercher une salle par nom..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-none border border-[#D3DFDA] bg-white pl-9 pr-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
          />
          <svg className="w-4 h-4 absolute left-3 top-3 text-[#4A7A60]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setCapacityFilter("ALL")}
            className={`rounded-none px-4 py-2 text-xs font-semibold transition ${
              capacityFilter === "ALL"
                ? "bg-[#2E5A44] text-white"
                : "bg-[#E2EAE5] text-[#2E5A44] hover:bg-[#D3DFDA]"
            }`}
          >
            Toutes ({salles.length})
          </button>
          <button
            onClick={() => setCapacityFilter("SMALL")}
            className={`rounded-none px-4 py-2 text-xs font-semibold transition ${
              capacityFilter === "SMALL"
                ? "bg-[#2E5A44] text-white"
                : "bg-[#E2EAE5] text-[#2E5A44] hover:bg-[#D3DFDA]"
            }`}
          >
            Petites (≤ 20 pers.)
          </button>
          <button
            onClick={() => setCapacityFilter("LARGE")}
            className={`rounded-none px-4 py-2 text-xs font-semibold transition ${
              capacityFilter === "LARGE"
                ? "bg-[#2E5A44] text-white"
                : "bg-[#E2EAE5] text-[#2E5A44] hover:bg-[#D3DFDA]"
            }`}
          >
            Grandes (&gt; 20 pers.)
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      {loading ? (
        <div className="py-12 text-center text-[#4a5e52]">Chargement des salles...</div>
      ) : error ? (
        <div className="rounded-none bg-red-50 p-6 text-center text-red-700">{error}</div>
      ) : filteredSalles.length === 0 ? (
        <div className="glass-card p-12 text-center text-[#4a5e52] rounded-none">
          Aucune salle ne correspond à votre recherche.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredSalles.map((salle) => (
            <div key={salle.id} className="glass-card overflow-hidden card-hover flex flex-col justify-between rounded-none border-t-4 border-t-[#2E5A44]">
              <div>
                <div className="bg-gradient-to-br from-[#2E5A44] to-[#1E3D2E] p-5 text-white flex items-center justify-between">
                  <div className="bg-white/10 p-2.5 rounded-none backdrop-blur-md">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
                    </svg>
                  </div>
                  <span className="rounded-none bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                    ID: #{salle.id}
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-[#1c2b22]">{salle.nom}</h3>
                    <p className="mt-2 text-sm font-medium text-[#4A7A60] flex items-center gap-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                      </svg>
                      Capacité : <span className="font-bold text-[#1c2b22]">{salle.capacite} personnes</span>
                    </p>
                  </div>

                  <div className="rounded-none bg-[#f2f5f3] p-4 border border-[#D3DFDA]/60">
                    <p className="text-xs uppercase tracking-wider font-semibold text-[#4A7A60]">Équipements</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {salle.equipements && salle.equipements.length > 0 ? (
                        salle.equipements.map((eq, idx) => (
                          <span key={idx} className="rounded-none bg-white border border-[#D3DFDA] px-3 py-1 text-xs font-medium text-[#1c2b22]">
                            {eq}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs italic text-gray-500">Aucun équipement renseigné</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Boutons d'action */}
              <div className="p-6 pt-0 flex items-center gap-3">
                <button
                  onClick={() => handleOpenEditModal(salle)}
                  className="flex-1 rounded-none bg-[#E2EAE5] py-2 text-xs font-bold text-[#2E5A44] hover:bg-[#2E5A44] hover:text-white transition flex items-center justify-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Modifier
                </button>
                <button
                  onClick={() => handleDelete(salle.id, salle.nom)}
                  className="rounded-none bg-red-50 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white transition flex items-center justify-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Ajouter / Modifier une Salle */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg glass-card p-6 shadow-2xl bg-white animate-fadeIn rounded-none border-t-4 border-t-[#2E5A44]">
            <div className="flex items-center justify-between border-b border-[#D3DFDA] pb-4">
              <h2 className="text-2xl font-bold text-[#1c2b22]">
                {editingSalle ? "Modifier la Salle" : "Ajouter une Nouvelle Salle"}
              </h2>
              <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 text-xl font-bold">
                ✕
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-none bg-red-50 p-3 text-xs text-red-700 font-medium">
                ⚠️ {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1">
                  Nom de la salle *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: Salle Réunion Innovation"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  className="w-full rounded-none border border-[#D3DFDA] px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1">
                  Capacité (personnes) *
                </label>
                <input
                  type="number"
                  min="1"
                  required
                  value={formData.capacite}
                  onChange={(e) => setFormData({ ...formData, capacite: Number(e.target.value) })}
                  className="w-full rounded-none border border-[#D3DFDA] px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1">
                  Équipements (séparés par une virgule)
                </label>
                <input
                  type="text"
                  placeholder="ex: Projecteur, WiFi, Visioconférence"
                  value={formData.equipementsStr}
                  onChange={(e) => setFormData({ ...formData, equipementsStr: e.target.value })}
                  className="w-full rounded-none border border-[#D3DFDA] px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                />
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-none px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary rounded-none"
                >
                  {isSubmitting ? "Enregistrement..." : editingSalle ? "Mettre à jour" : "Créer la Salle"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}