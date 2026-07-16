# Projet CRUD - Gestion des Salles et Réservations

Ce projet est une application web de gestion de salles de réunion et de réservations. Il se compose d'un backend en FastAPI et d'un frontend en Next.js.

## Structure du Projet

```text
mon-projet-crud/
├── .gitignore
├── README.md
├── backend/                  <-- Partie FastAPI (Étudiant 1)
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py           <-- Point d'entrée de l'API
│   │   ├── database.py       <-- Configuration SQLite & SQLAlchemy
│   │   ├── models.py         <-- Modèles de la Base de Données
│   │   ├── schemas.py        <-- Schémas de validation Pydantic
│   │   └── crud.py           <-- Logique des requêtes SQL et conflits
│   ├── requirements.txt      <-- Dépendances Python
│   └── database.db           <-- Fichier de BDD SQLite (ignoré dans Git)
│
└── frontend/                 <-- Partie Next.js (Étudiants 2 & 3)
    ├── package.json
    ├── tailwind.config.js
    ├── src/
    │   ├── app/
    │   │   ├── layout.tsx    <-- Layout global (Tailwind, Polices)
    │   │   ├── page.tsx      <-- Page d'accueil (Tableau de bord global)
    │   │   ├── salles/       <-- Pages pour gérer les salles
    │   │   └── reservations/ <-- Pages pour réserver
    │   └── components/       <-- Composants réutilisables (Calendrier, Formulaires)
```

## Attribution des Rôles

- **Étudiant 1 (Backend)** : Configuration SQLite, SQLAlchemy, modèles de données, schémas Pydantic, logique de conflit, endpoints FastAPI (CORS activé).
- **Étudiant 2 (Frontend - Salles & Calendrier)** : Dashboard, configuration Next.js/Tailwind, UI de gestion des salles, intégration du calendrier (FullCalendar / React Day Picker), filtres.
- **Étudiant 3 (Frontend - Réservations)** : Formulaire de réservation, validation côté client, appels API (Axios/Fetch), gestion des erreurs/conflits, liste et annulation des réservations.
