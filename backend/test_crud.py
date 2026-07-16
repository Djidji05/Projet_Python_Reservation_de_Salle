import sys
import os
from datetime import date, time
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Ajouter le dossier parent au PATH pour pouvoir importer app
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "..", "OneDrive/Desktop/Python_Project/backend")))

from app import models, schemas, crud
from app.database import Base

# Créer un moteur de base de données SQLite en mémoire pour les tests
TEST_DATABASE_URL = "sqlite:///:memory:"
engine = create_engine(TEST_DATABASE_URL, connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def safe_print(msg: str):
    """Affiche un message en évitant les erreurs d'encodage sur le terminal Windows."""
    try:
        # Tenter d'encoder dans l'encodage du terminal ou replier sur ascii
        encoding = sys.stdout.encoding or 'ascii'
        print(msg.encode(encoding, errors='replace').decode(encoding))
    except Exception:
        print(msg.encode('ascii', errors='ignore').decode('ascii'))

def run_tests():
    # 1. Créer les tables
    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    
    safe_print("--- Debut des tests backend ---")
    
    try:
        # 2. Créer une salle
        salle_in = schemas.SalleCreate(
            nom="Salle A",
            capacite=10,
            equipements=["Projecteur", "Tableau blanc"]
        )
        salle = crud.create_salle(db, salle_in)
        safe_print(f"Salle creee : {salle.nom} (ID: {salle.id}, Capacite: {salle.capacite}, Equipements: {salle.equipements})")
        assert salle.id == 1
        assert salle.nom == "Salle A"
        assert len(salle.equipements) == 2
        
        # 3. Créer une première réservation (10:00 - 11:30)
        res1_in = schemas.ReservationCreate(
            salle_id=salle.id,
            nom_reservant="Alice",
            date=date(2026, 7, 20),
            heure_debut=time(10, 0),
            heure_fin=time(11, 30)
        )
        res1 = crud.create_reservation(db, res1_in)
        safe_print(f"Reservation 1 creee : {res1.nom_reservant} de {res1.heure_debut} a {res1.heure_fin}")
        
        # 4. Tenter de créer une réservation en conflit direct (10:30 - 12:00) -> doit échouer
        res2_in = schemas.ReservationCreate(
            salle_id=salle.id,
            nom_reservant="Bob",
            date=date(2026, 7, 20),
            heure_debut=time(10, 30),
            heure_fin=time(12, 0)
        )
        try:
            crud.create_reservation(db, res2_in)
            safe_print("Echec : La reservation en conflit direct a ete acceptee !")
            sys.exit(1)
        except ValueError as e:
            safe_print(f"Succes : Conflit detecte correctement (10:30-12:00) : {e}")

        # 5. Tenter de créer une réservation en conflit inclus (10:15 - 11:00) -> doit échouer
        res3_in = schemas.ReservationCreate(
            salle_id=salle.id,
            nom_reservant="Charlie",
            date=date(2026, 7, 20),
            heure_debut=time(10, 15),
            heure_fin=time(11, 0)
        )
        try:
            crud.create_reservation(db, res3_in)
            safe_print("Echec : La reservation imbriquee a ete acceptee !")
            sys.exit(1)
        except ValueError as e:
            safe_print(f"Succes : Conflit detecte correctement (10:15-11:00) : {e}")

        # 6. Tenter de créer une réservation contiguë (11:30 - 12:30) -> doit réussir (pas de chevauchement)
        res4_in = schemas.ReservationCreate(
            salle_id=salle.id,
            nom_reservant="David",
            date=date(2026, 7, 20),
            heure_debut=time(11, 30),
            heure_fin=time(12, 30)
        )
        res4 = crud.create_reservation(db, res4_in)
        safe_print(f"Reservation contigue creee : {res4.nom_reservant} de {res4.heure_debut} a {res4.heure_fin}")
        
        # 7. Tenter de créer une réservation sur une autre date (même créneau) -> doit réussir
        res5_in = schemas.ReservationCreate(
            salle_id=salle.id,
            nom_reservant="Eve",
            date=date(2026, 7, 21),
            heure_debut=time(10, 0),
            heure_fin=time(11, 30)
        )
        res5 = crud.create_reservation(db, res5_in)
        safe_print(f"Reservation sur autre date creee : {res5.nom_reservant} le {res5.date} de {res5.heure_debut} a {res5.heure_fin}")
        
        # 8. Mettre à jour une réservation sans modifier le créneau (pas de conflit avec elle-même)
        res1_update_in = schemas.ReservationUpdate(
            salle_id=salle.id,
            nom_reservant="Alice Modifiee",
            date=date(2026, 7, 20),
            heure_debut=time(10, 0),
            heure_fin=time(11, 30)
        )
        res1_updated = crud.update_reservation(db, res1.id, res1_update_in)
        safe_print(f"Reservation mise a jour avec succes : {res1_updated.nom_reservant}")
        assert res1_updated.nom_reservant == "Alice Modifiee"
        
        # 9. Tenter de mettre à jour une réservation pour la mettre en conflit avec une autre -> doit échouer
        res4_update_in = schemas.ReservationUpdate(
            salle_id=salle.id,
            nom_reservant="David",
            date=date(2026, 7, 20),
            heure_debut=time(11, 0), # rentre en conflit avec 10:00 - 11:30
            heure_fin=time(12, 0)
        )
        try:
            crud.update_reservation(db, res4.id, res4_update_in)
            safe_print("Echec : La mise a jour vers un creneau en conflit a ete acceptee !")
            sys.exit(1)
        except ValueError as e:
            safe_print(f"Succes : Conflit de mise a jour detecte correctement : {e}")

        safe_print("--- Tous les tests backend sont passes avec succes ! ---")
        
    except Exception as ex:
        safe_print(f"Erreur inattendue : {ex}")
        sys.exit(1)
    finally:
        db.close()

if __name__ == "__main__":
    run_tests()
