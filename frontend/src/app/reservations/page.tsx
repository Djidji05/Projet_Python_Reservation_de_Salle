"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Salle {
  id: number;
  nom: string;
  capacite: number;
  equipements: string[] | null;
}

interface Reservation {
  id: number;
  salle_id: number;
  nom_reservant: string;
  date: string;         // format "YYYY-MM-DD"
  heure_debut: string;  // format "HH:MM:SS"
  heure_fin: string;    // format "HH:MM:SS"
  salle: Salle | null;
}

// ─── URL de base de l'API backend ────────────────────────────────────────────
const API_URL = "http://localhost:8000";

// ─── Composant principal ──────────────────────────────────────────────────────

export default function ListeReservationsPage() {
  // --- États ---
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [salles, setSalles] = useState<Salle[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);
  const [messageSucces, setMessageSucces] = useState<string | null>(null);

  // --- États pour la modale ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formSalleId, setFormSalleId] = useState("");
  const [formNomReservant, setFormNomReservant] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formHeureDebut, setFormHeureDebut] = useState("");
  const [formHeureFin, setFormHeureFin] = useState("");
  const [formErreur, setFormErreur] = useState<string | null>(null);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  // Filtres
  const [filtreDate, setFiltreDate] = useState("");
  const [filtreSalleId, setFiltreSalleId] = useState("");

  // ─── Charger les salles (pour le filtre) ──────────────────────────────────
  useEffect(() => {
    fetch(`${API_URL}/salles`)
      .then((res) => res.json())
      .then((data: Salle[]) => setSalles(data))
      .catch(() => {}); // Les salles sont optionnelles pour le filtre
  }, []);

  // ─── Charger les réservations (avec filtres) ───────────────────────────────
  const chargerReservations = async () => {
    setChargement(true);
    setErreur(null);

    // Construction de l'URL avec les filtres optionnels
    const params = new URLSearchParams();
    if (filtreSalleId) params.append("salle_id", filtreSalleId);
    if (filtreDate) params.append("date", filtreDate);

    const url = `${API_URL}/reservations${params.toString() ? "?" + params.toString() : ""}`;

    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Impossible de récupérer les réservations.");
      const data: Reservation[] = await res.json();
      setReservations(data);
    } catch (e: unknown) {
      if (e instanceof Error) {
        setErreur(e.message);
      } else {
        setErreur("Une erreur inconnue est survenue.");
      }
    } finally {
      setChargement(false);
    }
  };

  // Chargement initial
  useEffect(() => {
    chargerReservations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ─── Annuler une réservation ───────────────────────────────────────────────
  const annulerReservation = async (id: number, nomReservant: string) => {
    const confirme = window.confirm(
      `Voulez-vous vraiment annuler la réservation de "${nomReservant}" ?`
    );
    if (!confirme) return;

    try {
      const res = await fetch(`${API_URL}/reservations/${id}`, {
        method: "DELETE",
      });

      if (res.status === 204) {
        // Succès : retirer la réservation de la liste localement (sans rechargement)
        setReservations((prev) => prev.filter((r) => r.id !== id));
        afficherSucces("Réservation annulée avec succès.");
      } else {
        const data = await res.json();
        setErreur(data.detail || "Erreur lors de l'annulation.");
      }
    } catch {
      setErreur("Impossible de contacter le serveur.");
    }
  };

  // ─── Afficher un message de succès temporaire (3 secondes) ───────────────
  const afficherSucces = (msg: string) => {
    setMessageSucces(msg);
    setTimeout(() => setMessageSucces(null), 3000);
  };

  // ─── Formater l'heure : "09:00:00" → "09:00" ─────────────────────────────
  const formaterHeure = (heure: string) => heure.slice(0, 5);

  // ─── Formater la date : "2025-09-15" → "15/09/2025" ──────────────────────
  const formaterDate = (dateStr: string) => {
    const [annee, mois, jour] = dateStr.split("-");
    return `${jour}/${mois}/${annee}`;
  };

  // ─── Créer une réservation ───────────────────────────────────────────────────
  const creerReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormErreur(null);

    if (!formSalleId || !formNomReservant || !formDate || !formHeureDebut || !formHeureFin) {
      setFormErreur("Tous les champs sont requis.");
      return;
    }
    
    const heureDebut = formHeureDebut.length === 5 ? `${formHeureDebut}:00` : formHeureDebut;
    const heureFin = formHeureFin.length === 5 ? `${formHeureFin}:00` : formHeureFin;

    if (heureFin <= heureDebut) {
      setFormErreur("L'heure de fin doit être postérieure à l'heure de début.");
      return;
    }

    setEnvoiEnCours(true);
    try {
      const res = await fetch(`${API_URL}/reservations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          salle_id: parseInt(formSalleId, 10),
          nom_reservant: formNomReservant,
          date: formDate,
          heure_debut: heureDebut,
          heure_fin: heureFin,
        }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setFormSalleId("");
        setFormNomReservant("");
        setFormDate("");
        setFormHeureDebut("");
        setFormHeureFin("");
        afficherSucces("Réservation créée avec succès !");
        chargerReservations();
      } else {
        const data = await res.json();
        setFormErreur(data.detail || "Erreur lors de la création.");
      }
    } catch {
      setFormErreur("Impossible de contacter le serveur.");
    } finally {
      setEnvoiEnCours(false);
    }
  };

  // ─── Rendu ────────────────────────────────────────────────────────────────
  return (
    <main className="p-8">
      {/* Breadcrumb & Title */}
      <div className="mb-6">
        <div className="text-xs text-slate-400 font-medium mb-1 flex items-center gap-2">
          <span>🏠 Accueil</span>
          <span>&gt;</span>
          <span>Réservations</span>
        </div>
        <h1 className="text-2xl font-semibold text-[#2b3648]">
          Réservations
        </h1>
      </div>

      {/* Message de succès */}
      {messageSucces && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 text-green-700 text-sm rounded">
          {messageSucces}
        </div>
      )}

      {/* Message d'erreur */}
      {erreur && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded">
          {erreur}
        </div>
      )}

      {/* Card Container */}
      <div className="bg-white rounded-md shadow-sm border border-slate-200">
        
        {/* Card Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border-b border-slate-100 gap-4">
          <h2 className="text-base font-semibold text-slate-700">Liste</h2>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#5698d2] hover:bg-[#4a85ba] text-white px-4 py-2 rounded text-sm font-medium flex items-center justify-center gap-2 transition-colors"
            >
              <span className="text-lg leading-none">+</span> Nouvelle Réservation
            </button>
            
            {/* Filtres alignés à côté */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded px-2">
              <select
                id="filtre-salle"
                value={filtreSalleId}
                onChange={(e) => setFiltreSalleId(e.target.value)}
                className="bg-transparent border-none text-sm focus:ring-0 py-1.5 text-slate-600 cursor-pointer outline-none"
              >
                <option value="">Toutes salles</option>
                {salles.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nom}
                  </option>
                ))}
              </select>
              <div className="w-px h-4 bg-slate-300"></div>
              <input
                id="filtre-date"
                type="date"
                value={filtreDate}
                onChange={(e) => setFiltreDate(e.target.value)}
                className="bg-transparent border-none text-sm focus:ring-0 py-1.5 text-slate-600 outline-none"
              />
              <div className="w-px h-4 bg-slate-300"></div>
              <button 
                onClick={chargerReservations}
                className="text-xs text-slate-500 hover:text-slate-700 font-medium px-2 uppercase tracking-wider"
              >
                Filtrer
              </button>
            </div>
          </div>
        </div>

        {/* ─── Tableau des réservations ─────────────────────────────────────── */}
        <div className="overflow-x-auto">
          {chargement ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Chargement des données...
            </div>
          ) : reservations.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Aucune réservation trouvée.
            </div>
          ) : (
            <table className="w-full text-sm text-left whitespace-nowrap">
              <thead className="bg-[#f8fafc] text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 font-medium">Réservant</th>
                  <th className="px-6 py-4 font-medium">Salle</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Horaire</th>
                  <th className="px-6 py-4 font-medium">Statut</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-600">
                {reservations.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4">{r.nom_reservant}</td>
                    <td className="px-6 py-4">
                      {r.salle ? r.salle.nom : `Salle #${r.salle_id}`}
                    </td>
                    <td className="px-6 py-4">{formaterDate(r.date)}</td>
                    <td className="px-6 py-4">
                      {formaterHeure(r.heure_debut)} - {formaterHeure(r.heure_fin)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-emerald-500 font-medium">Confirmé</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {/* Icônes d'action style discret */}
                      <button
                        onClick={() => annulerReservation(r.id, r.nom_reservant)}
                        className="text-slate-300 hover:text-red-500 transition-colors p-1"
                        title="Annuler la réservation"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination simple (visuelle) */}
        {!chargement && reservations.length > 0 && (
          <div className="p-4 border-t border-slate-100 flex justify-center">
            <div className="flex items-center gap-1">
              <button className="px-3 py-1 border border-slate-200 rounded text-slate-400 hover:bg-slate-50">&lt;</button>
              <button className="px-3 py-1 border border-blue-500 bg-blue-500 text-white rounded">1</button>
              <button className="px-3 py-1 border border-slate-200 rounded text-slate-500 hover:bg-slate-50">2</button>
              <button className="px-3 py-1 border border-slate-200 rounded text-slate-500 hover:bg-slate-50">3</button>
              <button className="px-3 py-1 border border-slate-200 rounded text-slate-400 hover:bg-slate-50">&gt;</button>
            </div>
          </div>
        )}
      </div>

      {/* ─── Modale de Nouvelle Réservation ─────────────────────────────── */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-semibold text-slate-800">Nouvelle Réservation</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={creerReservation} className="p-6">
              {formErreur && (
                <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded border border-red-200">
                  {formErreur}
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Salle</label>
                  <select 
                    value={formSalleId}
                    onChange={(e) => setFormSalleId(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    required
                  >
                    <option value="">Sélectionnez une salle</option>
                    {salles.map((s) => (
                      <option key={s.id} value={s.id}>{s.nom} ({s.capacite} places)</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Nom du réservant</label>
                  <input 
                    type="text" 
                    value={formNomReservant}
                    onChange={(e) => setFormNomReservant(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    placeholder="Ex: Jean Dupont"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Date</label>
                  <input 
                    type="date" 
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Heure de début</label>
                    <input 
                      type="time" 
                      value={formHeureDebut}
                      onChange={(e) => setFormHeureDebut(e.target.value)}
                      className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-slate-700 mb-1">Heure de fin</label>
                    <input 
                      type="time" 
                      value={formHeureFin}
                      onChange={(e) => setFormHeureFin(e.target.value)}
                      className="w-full border border-slate-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>
              
              <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded transition-colors"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  disabled={envoiEnCours}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors disabled:opacity-50"
                >
                  {envoiEnCours ? "Création..." : "Confirmer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
