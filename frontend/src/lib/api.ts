export interface Salle {
  id: number;
  nom: string;
  capacite: number;
  equipements?: string[] | null;
}

export interface SalleCreate {
  nom: string;
  capacite: number;
  equipements?: string[];
}

export interface SalleUpdate {
  nom: string;
  capacite: number;
  equipements?: string[];
}

export interface Reservation {
  id: number;
  salle_id: number;
  nom_reservant: string;
  date: string;
  heure_debut: string;
  heure_fin: string;
  salle?: Salle | null;
}

export interface ReservationCreate {
  salle_id: number;
  nom_reservant: string;
  date: string;
  heure_debut: string;
  heure_fin: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// Mock de secours réactif si l'API FastAPI n'est pas lancée
let mockSalles: Salle[] = [
  { id: 1, nom: "Salle Conférence A", capacite: 50, equipements: ["Projecteur", "Tableau blanc", "WiFi"] },
  { id: 2, nom: "Salle Réunion B", capacite: 20, equipements: ["Écran LCD", "Téléconférence", "WiFi"] },
  { id: 3, nom: "Salle Formation C", capacite: 30, equipements: ["Projecteur", "Ordinateurs", "WiFi"] },
  { id: 4, nom: "Salle Événement D", capacite: 100, equipements: ["Scène", "Système audio", "Climatisation"] },
  { id: 5, nom: "Bureau Privé E", capacite: 6, equipements: ["Bureau équipé", "WiFi", "Café"] },
];

let mockReservations: Reservation[] = [
  { id: 1, salle_id: 1, nom_reservant: "Alice Dupont", date: "2026-08-08", heure_debut: "09:00:00", heure_fin: "11:30:00" },
  { id: 2, salle_id: 2, nom_reservant: "Bob Martin", date: "2026-08-08", heure_debut: "14:00:00", heure_fin: "16:00:00" },
  { id: 3, salle_id: 1, nom_reservant: "Charlie Bernard", date: "2026-08-09", heure_debut: "10:00:00", heure_fin: "12:00:00" },
  { id: 4, salle_id: 3, nom_reservant: "David Moreau", date: "2026-08-10", heure_debut: "08:30:00", heure_fin: "11:30:00" },
];

export async function fetchSalles(): Promise<Salle[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/salles`, { cache: "no-store" });
    if (!res.ok) throw new Error("Erreur serveur API");
    return await res.json();
  } catch (err) {
    console.warn("API indisponible, utilisation des données locales:", err);
    return mockSalles;
  }
}

export async function createSalle(data: SalleCreate): Promise<Salle> {
  try {
    const res = await fetch(`${API_BASE_URL}/salles`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.detail || "Erreur lors de la création de la salle");
    }
    return await res.json();
  } catch (err: any) {
    if (err.message && err.message !== "Failed to fetch") {
      throw err;
    }
    const newSalle: Salle = {
      id: Date.now(),
      nom: data.nom,
      capacite: data.capacite,
      equipements: data.equipements || [],
    };
    mockSalles.push(newSalle);
    return newSalle;
  }
}

export async function updateSalle(id: number, data: SalleUpdate): Promise<Salle> {
  try {
    const res = await fetch(`${API_BASE_URL}/salles/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.detail || "Erreur lors de la mise à jour de la salle");
    }
    return await res.json();
  } catch (err: any) {
    if (err.message && err.message !== "Failed to fetch") {
      throw err;
    }
    const index = mockSalles.findIndex((s) => s.id === id);
    if (index !== -1) {
      mockSalles[index] = { ...mockSalles[index], ...data };
      return mockSalles[index];
    }
    throw new Error("Salle non trouvée");
  }
}

export async function deleteSalle(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/salles/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.detail || "Erreur lors de la suppression de la salle");
    }
    return true;
  } catch (err: any) {
    if (err.message && err.message !== "Failed to fetch") {
      throw err;
    }
    mockSalles = mockSalles.filter((s) => s.id !== id);
    return true;
  }
}

export async function fetchReservations(salle_id?: number, date?: string): Promise<Reservation[]> {
  try {
    const params = new URLSearchParams();
    if (salle_id) params.append("salle_id", salle_id.toString());
    if (date) params.append("date", date);

    const url = `${API_BASE_URL}/reservations${params.toString() ? "?" + params.toString() : ""}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error("Erreur serveur API");
    return await res.json();
  } catch (err) {
    console.warn("API réservations indisponible, utilisation du mock local");
    let filtered = [...mockReservations];
    if (salle_id) filtered = filtered.filter((r) => r.salle_id === salle_id);
    if (date) filtered = filtered.filter((r) => r.date === date);
    return filtered;
  }
}

export async function createReservation(data: ReservationCreate): Promise<Reservation> {
  try {
    const res = await fetch(`${API_BASE_URL}/reservations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.detail || "Erreur lors de la réservation");
    }
    return await res.json();
  } catch (err: any) {
    if (err.message && err.message !== "Failed to fetch") {
      throw err;
    }
    const newRes: Reservation = {
      id: Date.now(),
      ...data,
    };
    mockReservations.push(newRes);
    return newRes;
  }
}

export async function deleteReservation(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/reservations/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.detail || "Erreur lors de la suppression");
    }
    return true;
  } catch (err: any) {
    if (err.message && err.message !== "Failed to fetch") {
      throw err;
    }
    mockReservations = mockReservations.filter((r) => r.id !== id);
    return true;
  }
}
