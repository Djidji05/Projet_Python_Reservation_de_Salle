"use client";

import { useEffect, useState } from "react";
import { Salle, Reservation, fetchSalles, fetchReservations } from "@/lib/api";

export default function CalendrierPage() {
  const [viewMode, setViewMode] = useState<"DAY" | "WEEK">("WEEK");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [salles, setSalles] = useState<Salle[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedSalleId, setSelectedSalleId] = useState<number | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  // Charger les salles et réservations
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const [sallesData, resData] = await Promise.all([fetchSalles(), fetchReservations()]);
      setSalles(sallesData);
      setReservations(resData);
      setLoading(false);
    }
    loadData();
  }, []);

  // Formater date ISO (YYYY-MM-DD)
  const formatISO = (d: Date) => d.toISOString().split("T")[0];

  // Navigation dans les dates
  const handleToday = () => setCurrentDate(new Date());

  const handlePrev = () => {
    const d = new Date(currentDate);
    if (viewMode === "DAY") {
      d.setDate(d.getDate() - 1);
    } else {
      d.setDate(d.getDate() - 7);
    }
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (viewMode === "DAY") {
      d.setDate(d.getDate() + 1);
    } else {
      d.setDate(d.getDate() + 7);
    }
    setCurrentDate(d);
  };

  // Calcul des jours de la semaine (du Lundi au Dimanche)
  const getDaysOfWeek = (baseDate: Date) => {
    const d = new Date(baseDate);
    const dayOfWeek = d.getDay(); // 0 est Dimanche, 1 est Lundi
    const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(d);
    monday.setDate(d.getDate() + distanceToMonday);

    const weekDays: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      weekDays.push(day);
    }
    return weekDays;
  };

  const weekDays = getDaysOfWeek(currentDate);

  // Heures affichées (08:00 à 20:00)
  const hours = Array.from({ length: 13 }, (_, i) => i + 8); // 8 à 20

  // Filtrer les réservations par salle
  const filteredReservations = reservations.filter((r) => {
    if (selectedSalleId !== "ALL" && r.salle_id !== Number(selectedSalleId)) {
      return false;
    }
    return true;
  });

  // Utilitaires de conversion des heures
  const parseHour = (timeStr: string) => {
    const [h, m] = timeStr.split(":").map(Number);
    return h + m / 60;
  };

  const dayNamesFr = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  const dayNamesFullFr = ["Dimanche", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];
  const monthNamesFr = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  return (
    <div className="space-y-8">
      {/* Entête */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">Planning interactif</p>
          <h1 className="mt-1 text-4xl font-extrabold text-[#1c2b22]">Calendrier des Réservations</h1>
          <p className="mt-1 text-sm text-[#4a5e52]">
            Visualisez les créneaux réservés par jour ou par semaine pour l'ensemble des salles.
          </p>
        </div>

        {/* Bascule Jour / Semaine */}
        <div className="flex rounded-none bg-[#E2EAE5] p-1 border border-[#D3DFDA]">
          <button
            onClick={() => setViewMode("DAY")}
            className={`rounded-none px-5 py-2 text-xs font-bold transition ${
              viewMode === "DAY" ? "bg-[#2E5A44] text-white shadow-md" : "text-[#2E5A44] hover:bg-[#D3DFDA]"
            }`}
          >
            Vue Jour
          </button>
          <button
            onClick={() => setViewMode("WEEK")}
            className={`rounded-none px-5 py-2 text-xs font-bold transition ${
              viewMode === "WEEK" ? "bg-[#2E5A44] text-white shadow-md" : "text-[#2E5A44] hover:bg-[#D3DFDA]"
            }`}
          >
            Vue Semaine
          </button>
        </div>
      </div>

      {/* Barre de contrôles et filtres */}
      <div className="glass-card p-4 rounded-none flex flex-col gap-4 md:flex-row md:items-center md:justify-between border-t-4 border-t-[#2E5A44]">
        {/* Naviguer dans le temps */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleToday}
            className="rounded-none bg-[#E2EAE5] px-4 py-2 text-xs font-bold text-[#2E5A44] hover:bg-[#2E5A44] hover:text-white transition flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Aujourd'hui
          </button>
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrev}
              className="rounded-none bg-[#E2EAE5] p-2 text-[#2E5A44] hover:bg-[#2E5A44] hover:text-white transition"
              title="Précédent"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={handleNext}
              className="rounded-none bg-[#E2EAE5] p-2 text-[#2E5A44] hover:bg-[#2E5A44] hover:text-white transition"
              title="Suivant"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <span className="text-base font-bold text-[#1c2b22] ml-2">
            {viewMode === "DAY"
              ? `${dayNamesFullFr[currentDate.getDay()]} ${currentDate.getDate()} ${monthNamesFr[currentDate.getMonth()]} ${currentDate.getFullYear()}`
              : `Semaine du ${weekDays[0].getDate()} ${monthNamesFr[weekDays[0].getMonth()]} au ${weekDays[6].getDate()} ${monthNamesFr[weekDays[6].getMonth()]} ${weekDays[6].getFullYear()}`}
          </span>
        </div>

        {/* Filtre par Salle */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold uppercase tracking-wider text-[#4A7A60]">Salle :</label>
          <select
            value={selectedSalleId}
            onChange={(e) => setSelectedSalleId(e.target.value === "ALL" ? "ALL" : Number(e.target.value))}
            className="rounded-none border border-[#D3DFDA] bg-white px-4 py-2 text-xs font-bold text-[#1c2b22] outline-none focus:ring-2 focus:ring-[#2E5A44]"
          >
            <option value="ALL">Toutes les salles ({salles.length})</option>
            {salles.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nom} ({s.capacite} pers.)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Grille du Calendrier */}
      {loading ? (
        <div className="py-16 text-center text-[#4a5e52]">Chargement du planning...</div>
      ) : (
        <div className="glass-card overflow-x-auto p-6 shadow-xl rounded-none">
          {viewMode === "DAY" ? (
            /* ================= VUE JOUR ================= */
            <div className="min-w-[700px]">
              {/* Entête des colonnes (Salles) */}
              <div className="grid border-b border-[#D3DFDA] pb-4" style={{ gridTemplateColumns: `80px repeat(${selectedSalleId === "ALL" ? salles.length : 1}, 1fr)` }}>
                <div className="text-xs font-bold uppercase text-[#4A7A60] flex items-center">Heures</div>
                {(selectedSalleId === "ALL" ? salles : salles.filter((s) => s.id === Number(selectedSalleId))).map((salle) => (
                  <div key={salle.id} className="text-center font-bold text-[#1c2b22] border-l border-[#D3DFDA] px-2">
                    <p className="text-sm font-bold flex items-center justify-center gap-1.5">
                      <svg className="w-4 h-4 text-[#2E5A44]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
                      </svg>
                      {salle.nom}
                    </p>
                    <p className="text-xs font-normal text-[#4A7A60]">{salle.capacite} personnes</p>
                  </div>
                ))}
              </div>

              {/* Grille Horaire Jour */}
              <div className="relative">
                {hours.map((hour) => (
                  <div
                    key={hour}
                    className="grid border-b border-[#D3DFDA]/40 text-xs text-gray-500 py-4 min-h-[60px]"
                    style={{ gridTemplateColumns: `80px repeat(${selectedSalleId === "ALL" ? salles.length : 1}, 1fr)` }}
                  >
                    <div className="font-semibold text-[#4A7A60]">{String(hour).padStart(2, "0")}:00</div>
                    {(selectedSalleId === "ALL" ? salles : salles.filter((s) => s.id === Number(selectedSalleId))).map((salle) => {
                      const dayStr = formatISO(currentDate);
                      const salleReservations = filteredReservations.filter(
                        (r) => r.salle_id === salle.id && r.date === dayStr
                      );

                      // Vérifier si une réservation commence ou se déroule à cette heure
                      const matchingRes = salleReservations.find((r) => {
                        const start = parseHour(r.heure_debut);
                        const end = parseHour(r.heure_fin);
                        return hour >= Math.floor(start) && hour < Math.ceil(end);
                      });

                      return (
                        <div key={salle.id} className="border-l border-[#D3DFDA]/40 px-2 relative min-h-[40px]">
                          {matchingRes && Math.floor(parseHour(matchingRes.heure_debut)) === hour && (
                            <div className="rounded-none bg-gradient-to-r from-[#2E5A44] to-[#1E3D2E] p-3 text-white shadow-md border-l-4 border-l-emerald-300 z-10 transition hover:scale-[1.01]">
                              <p className="font-bold text-xs flex items-center gap-1.5">
                                <svg className="w-3.5 h-3.5 text-emerald-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {matchingRes.nom_reservant}
                              </p>
                              <p className="text-[11px] opacity-90 mt-1 flex items-center gap-1">
                                <svg className="w-3 h-3 text-emerald-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {matchingRes.heure_debut.slice(0, 5)} - {matchingRes.heure_fin.slice(0, 5)}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* ================= VUE SEMAINE ================= */
            <div className="min-w-[800px]">
              {/* Entête des colonnes (Jours de la semaine) */}
              <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-[#D3DFDA] pb-4">
                <div className="text-xs font-bold uppercase text-[#4A7A60] flex items-center">Heures</div>
                {weekDays.map((day, idx) => {
                  const isToday = formatISO(day) === formatISO(new Date());
                  return (
                    <div
                      key={idx}
                      className={`text-center font-bold border-l border-[#D3DFDA] px-2 py-1 rounded-none ${
                        isToday ? "bg-[#2E5A44] text-white" : "text-[#1c2b22]"
                      }`}
                    >
                      <p className="text-xs uppercase">{dayNamesFr[day.getDay()]}</p>
                      <p className="text-lg font-extrabold">{day.getDate()}</p>
                    </div>
                  );
                })}
              </div>

              {/* Grille Horaire Semaine */}
              <div className="relative">
                {hours.map((hour) => (
                  <div key={hour} className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-[#D3DFDA]/40 text-xs text-gray-500 py-4 min-h-[60px]">
                    <div className="font-semibold text-[#4A7A60]">{String(hour).padStart(2, "0")}:00</div>
                    {weekDays.map((day, idx) => {
                      const dayStr = formatISO(day);
                      const dayReservations = filteredReservations.filter((r) => r.date === dayStr);

                      // Réservations pour cette heure ce jour-là
                      const matchingResList = dayReservations.filter((r) => {
                        const start = parseHour(r.heure_debut);
                        const end = parseHour(r.heure_fin);
                        return hour >= Math.floor(start) && hour < Math.ceil(end);
                      });

                      return (
                        <div key={idx} className="border-l border-[#D3DFDA]/40 px-2 space-y-1">
                          {matchingResList.map((res) => {
                            if (Math.floor(parseHour(res.heure_debut)) === hour) {
                              const salleObj = salles.find((s) => s.id === res.salle_id);
                              return (
                                <div
                                  key={res.id}
                                  className="rounded-none bg-gradient-to-r from-[#2E5A44] to-[#1E3D2E] p-2 text-white shadow-md border-l-2 border-l-emerald-300 transition hover:scale-[1.01]"
                                >
                                  <p className="font-bold text-[11px] truncate flex items-center gap-1">
                                    <svg className="w-3 h-3 text-emerald-200 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
                                    </svg>
                                    <span className="truncate">{salleObj ? salleObj.nom : `Salle #${res.salle_id}`}</span>
                                  </p>
                                  <p className="text-[10px] truncate opacity-90 flex items-center gap-1 mt-0.5">
                                    <svg className="w-2.5 h-2.5 text-emerald-200 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    <span className="truncate">{res.nom_reservant}</span>
                                  </p>
                                  <p className="text-[10px] font-mono opacity-80 mt-0.5 flex items-center gap-1">
                                    <svg className="w-2.5 h-2.5 text-emerald-200 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    {res.heure_debut.slice(0, 5)} - {res.heure_fin.slice(0, 5)}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          })}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}