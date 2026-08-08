"use client";

import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { Salle, Reservation, fetchSalles, fetchReservations, createReservation, deleteReservation } from "@/lib/api";

export default function ReservationsPage() {
  const [salles, setSalles] = useState<Salle[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filtres pour la liste des réservations
  const [filterSalleId, setFilterSalleId] = useState<string>("ALL");
  const [filterDate, setFilterDate] = useState<string>("");
  const [filterSearch, setFilterSearch] = useState<string>("");

  const [formData, setFormData] = useState({
    salle_id: "",
    date: "",
    heureDebut: "",
    heureFin: "",
    nom_reservant: "",
    email: "",
    phone: "",
    description: "",
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [sallesData, resData] = await Promise.all([fetchSalles(), fetchReservations()]);
      setSalles(sallesData);
      setReservations(resData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!formData.salle_id) {
      setErrorMessage("Veuillez sélectionner une salle.");
      return;
    }

    try {
      setIsSubmitting(true);
      await createReservation({
        salle_id: Number(formData.salle_id),
        nom_reservant: formData.nom_reservant.trim(),
        date: formData.date,
        heure_debut: formData.heureDebut + ":00",
        heure_fin: formData.heureFin + ":00",
      });

      setSuccessMessage("Réservation effectuée avec succès !");
      setFormData({
        salle_id: "",
        date: "",
        heureDebut: "",
        heureFin: "",
        nom_reservant: "",
        email: "",
        phone: "",
        description: "",
      });
      await loadData();
    } catch (err: any) {
      setErrorMessage(err.message || "Erreur lors de la création de la réservation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number, nom: string) => {
    if (confirm(`Voulez-vous vraiment annuler la réservation de ${nom} ?`)) {
      try {
        await deleteReservation(id);
        await loadData();
      } catch (err: any) {
        alert(err.message || "Erreur lors de l'annulation.");
      }
    }
  };

  // Filtrage des réservations affichées
  const filteredReservations = reservations.filter((r) => {
    if (filterSalleId !== "ALL" && r.salle_id !== Number(filterSalleId)) {
      return false;
    }
    if (filterDate && r.date !== filterDate) {
      return false;
    }
    if (filterSearch && !r.nom_reservant.toLowerCase().includes(filterSearch.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">
            Planification intelligente
          </p>
          <h1 className="mt-1 text-4xl font-extrabold text-[#1c2b22]">
            Réservations
          </h1>
          <p className="mt-1 text-sm text-[#4a5e52]">
            Créez, filtrez et suivez vos réservations avec contrôle automatique des conflits d'horaires.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/calendrier" className="btn-secondary w-full text-center md:w-auto rounded-none flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Voir le Calendrier
          </Link>
          <Link href="/salles" className="btn-primary w-full text-center md:w-auto rounded-none flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
            </svg>
            Gérer les salles
          </Link>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        {/* Formulaire de création */}
        <section className="glass-card p-6 shadow-xl rounded-none border-t-4 border-t-[#2E5A44]">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">
                Nouvelle réservation
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#1c2b22]">
                Complétez les détails de votre séance
              </h2>
            </div>
            <span className="rounded-none bg-[#E2EAE5] px-3 py-1.5 text-xs font-bold text-[#2E5A44] flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Vérification Optimale
            </span>
          </div>

          {errorMessage && (
            <div className="mb-6 rounded-none bg-red-50 p-4 border-l-4 border-l-red-600 text-sm font-semibold text-red-700 flex items-center gap-2">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-6 rounded-none bg-emerald-50 p-4 border-l-4 border-l-emerald-600 text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="salle_id">
                  Salle *
                </label>
                <select
                  id="salle_id"
                  name="salle_id"
                  value={formData.salle_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-none border border-[#D3DFDA] bg-white px-4 py-2.5 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                >
                  <option value="">Sélectionnez une salle</option>
                  {salles.map((salle) => (
                    <option key={salle.id} value={salle.id}>
                      {salle.nom} ({salle.capacite} pers.)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="date">
                  Date *
                </label>
                <input
                  id="date"
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-none border border-[#D3DFDA] bg-white px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="heureDebut">
                  Heure de début *
                </label>
                <input
                  id="heureDebut"
                  type="time"
                  name="heureDebut"
                  value={formData.heureDebut}
                  onChange={handleChange}
                  required
                  className="w-full rounded-none border border-[#D3DFDA] bg-white px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="heureFin">
                  Heure de fin *
                </label>
                <input
                  id="heureFin"
                  type="time"
                  name="heureFin"
                  value={formData.heureFin}
                  onChange={handleChange}
                  required
                  className="w-full rounded-none border border-[#D3DFDA] bg-white px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="nom_reservant">
                  Nom du réservant *
                </label>
                <input
                  id="nom_reservant"
                  type="text"
                  name="nom_reservant"
                  value={formData.nom_reservant}
                  onChange={handleChange}
                  required
                  className="w-full rounded-none border border-[#D3DFDA] bg-white px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                  placeholder="ex: Jean Dupont"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-none border border-[#D3DFDA] bg-white px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                  placeholder="votre@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#4A7A60] mb-1" htmlFor="description">
                Description / Motif
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-none border border-[#D3DFDA] bg-white px-4 py-2 text-sm text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44] resize-none"
                placeholder="Détails supplémentaires..."
              />
            </div>

            <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 text-center font-bold rounded-none flex items-center justify-center gap-2">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M5 13l4 4L19 7" />
              </svg>
              {isSubmitting ? "Réservation en cours..." : "Confirmer la Réservation"}
            </button>
          </form>
        </section>

        {/* Liste des réservations avec Filtres */}
        <section className="space-y-5">
          <div className="glass-card p-6 rounded-none border-t-4 border-t-[#2E5A44]">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">Planning</p>
                <h2 className="mt-1 text-2xl font-bold text-[#1c2b22]">Réservations</h2>
              </div>
              <span className="rounded-none bg-[#E2EAE5] px-3 py-1 text-xs font-bold text-[#2E5A44]">
                {filteredReservations.length} affichée(s)
              </span>
            </div>

            {/* BARRE DE FILTRES POUR LES RÉSERVATIONS */}
            <div className="mb-4 space-y-3 rounded-none bg-[#f2f5f3] p-3 border border-[#D3DFDA]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#4A7A60]">Filtrer la liste :</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <select
                  value={filterSalleId}
                  onChange={(e) => setFilterSalleId(e.target.value)}
                  className="rounded-none border border-[#D3DFDA] bg-white px-3 py-1.5 text-xs text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                >
                  <option value="ALL">Toutes les salles</option>
                  {salles.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nom}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="rounded-none border border-[#D3DFDA] bg-white px-3 py-1.5 text-xs text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                />
              </div>

              <div className="flex items-center gap-2">
                <div className="relative w-full">
                  <input
                    type="text"
                    placeholder="Rechercher par nom de réservant..."
                    value={filterSearch}
                    onChange={(e) => setFilterSearch(e.target.value)}
                    className="w-full rounded-none border border-[#D3DFDA] bg-white pl-8 pr-3 py-1.5 text-xs text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
                  />
                  <svg className="w-3.5 h-3.5 absolute left-2.5 top-2 text-[#4A7A60]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                {(filterSalleId !== "ALL" || filterDate || filterSearch) && (
                  <button
                    onClick={() => {
                      setFilterSalleId("ALL");
                      setFilterDate("");
                      setFilterSearch("");
                    }}
                    className="rounded-none bg-gray-200 px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-300 transition whitespace-nowrap"
                  >
                    Réinitialiser
                  </button>
                )}
              </div>
            </div>

            {loading ? (
              <p className="py-6 text-center text-[#4a5e52]">Chargement...</p>
            ) : filteredReservations.length === 0 ? (
              <p className="py-6 text-center text-[#4a5e52]">Aucune réservation ne correspond à vos filtres.</p>
            ) : (
              <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
                {filteredReservations.map((r) => {
                  const salleObj = salles.find((s) => s.id === r.salle_id);
                  return (
                    <div key={r.id} className="rounded-none border border-[#D3DFDA] bg-white p-4 shadow-sm hover:shadow-md transition border-l-4 border-l-[#2E5A44]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-[#4A7A60] flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
                            </svg>
                            {salleObj ? salleObj.nom : `Salle #${r.salle_id}`}
                          </span>
                          <h3 className="mt-1 text-base font-bold text-[#1c2b22] flex items-center gap-1.5">
                            <svg className="w-4 h-4 text-[#2E5A44]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            {r.nom_reservant}
                          </h3>
                        </div>
                        <button
                          onClick={() => handleDelete(r.id, r.nom_reservant)}
                          className="rounded-none bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-600 hover:text-white transition flex items-center gap-1"
                          title="Annuler cette réservation"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Annuler
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-xs text-[#4a5e52] pt-2 border-t border-[#D3DFDA]/50">
                        <p className="font-semibold flex items-center gap-1">
                          <svg className="w-3.5 h-3.5 text-[#4A7A60]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          {r.date}
                        </p>
                        <p className="font-bold text-[#2E5A44] flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          {r.heure_debut.slice(0, 5)} - {r.heure_fin.slice(0, 5)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="glass-card p-6 rounded-none border-t-4 border-t-[#2E5A44]">
            <h3 className="text-xl font-bold text-[#1c2b22] flex items-center gap-2">
              <svg className="w-5 h-5 text-[#2E5A44]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Gestion des reservations
            </h3>
            <p className="mt-2 text-sm text-[#4a5e52]">
            Optimisez votre travail
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}