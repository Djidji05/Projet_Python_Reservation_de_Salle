"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { fetchSalles, fetchReservations, Salle, Reservation } from "@/lib/api";

// Importations Chart.js & react-chartjs-2
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

// Enregistrement des composants Chart.js
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Home() {
  const [stats, setStats] = useState([
    { label: "Salles Disponibles", value: "-" },
    { label: "Réservations À Venir", value: "-" },
    { label: "Utilisateurs Uniques", value: "-" },
    { label: "Taux d'Occupation", value: "-" },
  ]);
  const [loading, setLoading] = useState(true);

  const [barChartData, setBarChartData] = useState<any>(null);
  const [doughnutChartData, setDoughnutChartData] = useState<any>(null);

  useEffect(() => {
    async function loadRealData() {
      try {
        setLoading(true);
        const [salles, reservations] = await Promise.all([
          fetchSalles(),
          fetchReservations(),
        ]);

        const totalSalles = salles.length;
        const todayStr = new Date().toISOString().split("T")[0];

        const activeReservations = reservations.filter(
          (r: Reservation) => r.date >= todayStr
        );

        const uniqueUsers = new Set(
          reservations.map((r: Reservation) => r.nom_reservant.trim().toLowerCase())
        ).size;

        const todayReservations = reservations.filter(
          (r: Reservation) => r.date === todayStr
        );
        const sallesReserveesAujourdhui = new Set(
          todayReservations.map((r: Reservation) => r.salle_id)
        ).size;

        const occupationRate =
          totalSalles > 0
            ? Math.round((sallesReserveesAujourdhui / totalSalles) * 100)
            : 0;

        setStats([
          { label: "Salles Disponibles", value: totalSalles.toString() },
          { label: "Réservations À Venir", value: activeReservations.length.toString() },
          { label: "Utilisateurs Uniques", value: uniqueUsers.toString() },
          { label: "Taux d'Occupation", value: `${occupationRate}%` },
        ]);

        // Graphique Bâtons
        const reservationCountsBySalle: { [key: string]: number } = {};
        salles.forEach((salle: Salle) => {
          reservationCountsBySalle[salle.nom] = 0;
        });

        reservations.forEach((r: Reservation) => {
          const salleFound = salles.find((s: Salle) => s.id === r.salle_id);
          const salleName = salleFound ? salleFound.nom : `Salle #${r.salle_id}`;
          reservationCountsBySalle[salleName] = (reservationCountsBySalle[salleName] || 0) + 1;
        });

        setBarChartData({
          labels: Object.keys(reservationCountsBySalle),
          datasets: [
            {
              label: "Nombre de réservations",
              data: Object.values(reservationCountsBySalle),
              backgroundColor: "#2E5A44",
              hoverBackgroundColor: "#1E3D2E",
              borderRadius: 0,
            },
          ],
        });

        // Graphique Donut (Assorti aux couleurs Terracotta/Sauge du modèle)
        const smallSallesCount = salles.filter((s: Salle) => s.capacite <= 20).length;
        const largeSallesCount = salles.filter((s: Salle) => s.capacite > 20).length;

        setDoughnutChartData({
          labels: ["≤ 20 personnes", "> 20 personnes"],
          datasets: [
            {
              data: [smallSallesCount, largeSallesCount],
              backgroundColor: ["#C86D3B", "#2E5A44"],
              borderColor: ["#f2f5f3", "#f2f5f3"],
              borderWidth: 2,
            },
          ],
        });
      } catch (error) {
        console.error("Erreur de chargement des données :", error);
      } finally {
        setLoading(false);
      }
    }

    loadRealData();
  }, []);

  return (
    <div className="relative space-y-12 overflow-hidden py-4">
      {/* ========================================================= */}
      {/* FOND ARTISTIQUE GÉOMÉTRIQUE (INSPIRÉ DU MODÈLE D'IMAGE) */}
      {/* ========================================================= */}
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-35">
        {/* Ligne verticale noire gauche avec axe croisé */}
        <div className="absolute left-[8%] top-0 h-full w-[2px] bg-[#1c2b22]" />
        <div className="absolute left-[3%] top-[32%] h-[2px] w-[12%] bg-[#1c2b22]" />
        <div className="absolute left-[7%] top-[31%] h-6 w-6 rounded-full border-2 border-[#1c2b22] bg-[#2E5A44]" />

        {/* Grand demi-disque vert supérieur */}
        <div className="absolute right-[12%] -top-12 h-64 w-32 rounded-l-full bg-[#2E5A44]" />
        
        {/* Arc de cercle jaune/ocre supérieur */}
        <div className="absolute right-[22%] top-8 h-40 w-40 rounded-full border-4 border-t-[#D9A036] border-r-[#D9A036] border-b-transparent border-l-transparent rotate-45" />

        {/* Cercles superposés terracotta / ocre (Centre droite) */}
        <div className="absolute right-[10%] top-[35%] h-48 w-48 rounded-full bg-[#E0935D]/40" />
        <div className="absolute right-[12%] top-[38%] h-36 w-36 rounded-full bg-[#C86D3B] shadow-lg" />
        <div className="absolute right-[16%] top-[36%] h-full w-[2px] bg-[#C86D3B]" />

        {/* Disque vert foncé inférieur gauche + arc croisé */}
        <div className="absolute left-[15%] bottom-[15%] h-56 w-56 rounded-full bg-[#2E5A44]" />
        <div className="absolute left-[10%] bottom-[12%] h-[2px] w-[25%] bg-[#1c2b22]" />
        <div className="absolute left-[20%] bottom-[8%] h-[200px] w-[2px] bg-[#1c2b22]" />
        <div className="absolute left-[12%] bottom-[8%] h-64 w-64 rounded-full border-2 border-b-[#2E5A44] border-l-[#2E5A44] border-t-transparent border-r-transparent" />

        {/* Petites pastilles décoratives */}
        <div className="absolute left-[6%] top-[45%] h-5 w-5 rounded-full bg-[#E8DCC4] border border-[#1c2b22]/20" />
        <div className="absolute left-[6%] top-[49%] h-5 w-5 rounded-full bg-[#C86D3B]" />
        <div className="absolute left-[21%] bottom-[25%] h-4 w-4 rounded-full bg-[#E8DCC4]" />
      </div>

      {/* ========================================================= */}
      {/* SECTION HERO / BANNIÈRE                                   */}
      {/* ========================================================= */}
      <section className="grid gap-8 lg:grid-cols-[1.5fr_1fr] items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 border-l-4 border-[#2E5A44] bg-white/80 px-3 py-1 shadow-sm backdrop-blur-md">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#4A7A60]">
              Gestion de salles premium
            </span>
          </div>
          <h1 className="text-5xl font-black tracking-tight text-[#1c2b22] sm:text-6xl leading-none">
            Réservez vos salles <span className="text-[#2E5A44] underline decoration-[#C86D3B] underline-offset-8">facilement</span> et rapidement.
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-[#4a5e52]">
            Une expérience fluide et intuitive pour consulter les disponibilités, éviter les conflits et orchestrer vos réunions avec précision.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row pt-2">
            <Link href="/salles" className="btn-primary w-full text-center sm:w-auto rounded-none shadow-md hover:shadow-xl">
              Voir les salles
            </Link>
            <Link href="/reservations" className="btn-secondary w-full text-center sm:w-auto rounded-none border border-[#D3DFDA]">
              Créer une réservation
            </Link>
          </div>
        </div>

        {/* Hero Card Géométrique */}
        <div className="hero-card relative overflow-hidden bg-gradient-to-br from-[#2E5A44] via-[#244837] to-[#1E3D2E] p-8 rounded-none shadow-2xl text-white border-b-8 border-b-[#C86D3B]">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D9A036]/20 border border-white/10" />
          <div className="absolute -left-12 -bottom-12 h-36 w-36 rotate-45 bg-[#C86D3B]/20 border border-white/10" />

          <div className="relative z-10 flex justify-between items-start gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#D9A036]">
                Espace Réunion
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-white">
                Système Intelligent
              </h2>
            </div>
            <div className="rounded-none bg-white/15 px-3 py-1.5 text-xs font-mono font-bold text-white backdrop-blur-md border border-white/20">
              The Genius
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-4">
            <div className="rounded-none bg-black/20 p-4 backdrop-blur-md border-l-4 border-l-[#D9A036]">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100/80">
                Performance
              </p>
              <p className="mt-1 text-sm font-medium text-white/90">
                Contrôle automatique et instantané de chevauchement d'horaires.
              </p>
            </div>
            <div className="rounded-none bg-white/10 p-4 flex items-center justify-between gap-4 backdrop-blur-md">
              <div>
                <p className="text-xs text-white/70 uppercase tracking-wider">Status</p>
                <p className="text-xl font-bold text-white mt-0.5">Opérationnel</p>
              </div>
              <span className="inline-flex items-center gap-1.5 bg-[#C86D3B] px-3 py-1 text-xs font-bold text-white">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                En direct
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* CARTES DE STATISTIQUES AVEC DESIGN GEOMETRIQUE           */}
      {/* ========================================================= */}
      <section className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {/* Card 1 */}
        <div className="glass-card relative overflow-hidden p-6 rounded-none border-l-4 border-l-[#2E5A44] shadow-sm hover:shadow-md transition">
          <div className="absolute right-0 top-0 h-12 w-12 bg-[#2E5A44]/10 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">
              Salles Disponibles
            </p>
            <div className="bg-[#E2EAE5] p-2 text-[#2E5A44]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between relative z-10">
            <span className="text-4xl font-black text-[#1c2b22]">
              {loading ? "..." : stats[0].value}
            </span>
            <span className="text-xs font-bold text-[#2E5A44] bg-[#E2EAE5] px-2 py-1">
              Espaces actifs
            </span>
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-card relative overflow-hidden p-6 rounded-none border-l-4 border-l-[#C86D3B] shadow-sm hover:shadow-md transition">
          <div className="absolute right-0 top-0 h-12 w-12 bg-[#C86D3B]/10 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C86D3B]">
              Réservations À Venir
            </p>
            <div className="bg-[#FBEBE4] p-2 text-[#C86D3B]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between relative z-10">
            <span className="text-4xl font-black text-[#1c2b22]">
              {loading ? "..." : stats[1].value}
            </span>
            <span className="text-xs font-bold text-[#C86D3B] bg-[#FBEBE4] px-2 py-1">
              Planifiées
            </span>
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-card relative overflow-hidden p-6 rounded-none border-l-4 border-l-[#D9A036] shadow-sm hover:shadow-md transition">
          <div className="absolute right-0 top-0 h-12 w-12 bg-[#D9A036]/10 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A37318]">
              Utilisateurs Uniques
            </p>
            <div className="bg-[#FAF3DC] p-2 text-[#A37318]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between relative z-10">
            <span className="text-4xl font-black text-[#1c2b22]">
              {loading ? "..." : stats[2].value}
            </span>
            <span className="text-xs font-bold text-[#A37318] bg-[#FAF3DC] px-2 py-1">
              Inscrits
            </span>
          </div>
        </div>

        {/* Card 4 */}
        <div className="glass-card relative overflow-hidden p-6 rounded-none border-l-4 border-l-[#2E5A44] shadow-sm hover:shadow-md transition">
          <div className="absolute right-0 top-0 h-12 w-12 bg-[#2E5A44]/10 rounded-bl-full pointer-events-none" />
          <div className="flex items-center justify-between relative z-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">
              Taux d'Occupation
            </p>
            <div className="bg-[#E2EAE5] p-2 text-[#2E5A44]">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between relative z-10">
            <span className="text-4xl font-black text-[#1c2b22]">
              {loading ? "..." : stats[3].value}
            </span>
            <span className="text-xs font-bold text-[#2E5A44] bg-[#E2EAE5] px-2 py-1">
              Aujourd'hui
            </span>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION GRAPHIQUES DYNAMIQUES CHART.JS                    */}
      {/* ========================================================= */}
      <section className="grid gap-8 lg:grid-cols-3">
        {/* Graphique en Bâtons */}
        <div className="glass-card relative overflow-hidden p-6 rounded-none lg:col-span-2 border-t-4 border-t-[#2E5A44] shadow-sm">
          <div className="flex items-center justify-between border-b border-[#D3DFDA]/60 pb-3 mb-4">
            <div>
              <h2 className="text-xl font-bold text-[#1c2b22]">
                📊 Réservations par Salle
              </h2>
              <p className="text-xs text-[#4a5e52]">
                Répartition globale du nombre de créneaux réservés par espace.
              </p>
            </div>
            <span className="h-3 w-3 bg-[#2E5A44]" />
          </div>
          {loading || !barChartData ? (
            <div className="h-64 flex items-center justify-center text-[#4a5e52]">
              Chargement des données...
            </div>
          ) : (
            <div className="h-64">
              <Bar
                data={barChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: { stepSize: 1 },
                    },
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Graphique Donut */}
        <div className="glass-card relative overflow-hidden p-6 rounded-none border-t-4 border-t-[#C86D3B] shadow-sm">
          <div className="flex items-center justify-between border-b border-[#D3DFDA]/60 pb-3 mb-4">
            <div>
              <h2 className="text-xl font-bold text-[#1c2b22]">
                🏛️ Tailles des Salles
              </h2>
              <p className="text-xs text-[#4a5e52]">
                Petites vs Grandes capacités.
              </p>
            </div>
            <span className="h-3 w-3 bg-[#C86D3B]" />
          </div>
          {loading || !doughnutChartData ? (
            <div className="h-64 flex items-center justify-center text-[#4a5e52]">
              Chargement...
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center">
              <Doughnut
                data={doughnutChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: "bottom" },
                  },
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* ACTIONS RAPIDES RESTRUCTURÉES                             */}
      {/* ========================================================= */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#4A7A60]">
            Raccourcis
          </p>
          <h2 className="text-3xl font-extrabold text-[#1c2b22] mt-0.5">Actions rapides</h2>
          <p className="mt-1 text-sm text-[#4a5e52]">
            Accédez directement aux fonctionnalités principales de votre espace.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Action 1 */}
          <Link
            href="/salles"
            className="group glass-card relative overflow-hidden p-6 rounded-none border-t-4 border-t-[#2E5A44] transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-[#2E5A44]/5 transition-transform duration-500 group-hover:scale-150 group-hover:bg-[#2E5A44]/10 pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <div className="bg-[#E2EAE5] p-3 text-[#2E5A44] transition-colors group-hover:bg-[#2E5A44] group-hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5m0 0h4m-4 0V10h4v11m-5 4v-4m0 0h-2" />
                </svg>
              </div>
              <span className="text-[#2E5A44] font-extrabold text-xl transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
            <h3 className="mt-6 text-xl font-bold text-[#1c2b22] relative z-10">
              Gérer les Salles
            </h3>
            <p className="mt-2 text-sm text-[#4a5e52] leading-relaxed relative z-10">
              Consultez, ajoutez et administrez toutes les salles disponibles ainsi que leurs équipements.
            </p>
          </Link>

          {/* Action 2 */}
          <Link
            href="/reservations"
            className="group glass-card relative overflow-hidden p-6 rounded-none border-t-4 border-t-[#C86D3B] transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-[#C86D3B]/5 transition-transform duration-500 group-hover:scale-150 group-hover:bg-[#C86D3B]/10 pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <div className="bg-[#FBEBE4] p-3 text-[#C86D3B] transition-colors group-hover:bg-[#C86D3B] group-hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <span className="text-[#C86D3B] font-extrabold text-xl transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
            <h3 className="mt-6 text-xl font-bold text-[#1c2b22] relative z-10">
              Faire une Réservation
            </h3>
            <p className="mt-2 text-sm text-[#4a5e52] leading-relaxed relative z-10">
              Réservez rapidement un créneau horaire avec détection automatique des conflits d'emploi du temps.
            </p>
          </Link>

          {/* Action 3 */}
          <Link
            href="/calendrier"
            className="group glass-card relative overflow-hidden p-6 rounded-none border-t-4 border-t-[#D9A036] transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
          >
            <div className="absolute -right-6 -bottom-6 h-24 w-24 rounded-full bg-[#D9A036]/5 transition-transform duration-500 group-hover:scale-150 group-hover:bg-[#D9A036]/10 pointer-events-none" />
            <div className="flex items-center justify-between relative z-10">
              <div className="bg-[#FAF3DC] p-3 text-[#A37318] transition-colors group-hover:bg-[#D9A036] group-hover:text-white">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="square" strokeLinejoin="miter" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-[#A37318] font-extrabold text-xl transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </div>
            <h3 className="mt-6 text-xl font-bold text-[#1c2b22] relative z-10">
              Voir l'Agenda
            </h3>
            <p className="mt-2 text-sm text-[#4a5e52] leading-relaxed relative z-10">
              Accédez au calendrier interactif jour/semaine pour visualiser la disponibilité globale des salles.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}