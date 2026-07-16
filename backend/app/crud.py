from sqlalchemy.orm import Session
from datetime import date, time
from typing import Optional
from . import models, schemas

# ==========================================
# CRUD SALLES
# ==========================================

def get_salle(db: Session, salle_id: int):
    return db.query(models.Salle).filter(models.Salle.id == salle_id).first()

def get_salle_by_name(db: Session, nom: str):
    return db.query(models.Salle).filter(models.Salle.nom == nom).first()

def get_salles(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Salle).offset(skip).limit(limit).all()

def create_salle(db: Session, salle: schemas.SalleCreate):
    db_salle = models.Salle(
        nom=salle.nom,
        capacite=salle.capacite,
        equipements=salle.equipements
    )
    db.add(db_salle)
    db.commit()
    db.refresh(db_salle)
    return db_salle

def update_salle(db: Session, salle_id: int, salle_update: schemas.SalleUpdate):
    db_salle = get_salle(db, salle_id)
    if not db_salle:
        return None
    db_salle.nom = salle_update.nom
    db_salle.capacite = salle_update.capacite
    db_salle.equipements = salle_update.equipements
    db.commit()
    db.refresh(db_salle)
    return db_salle

def delete_salle(db: Session, salle_id: int):
    db_salle = get_salle(db, salle_id)
    if db_salle:
        db.delete(db_salle)
        db.commit()
        return True
    return False


# ==========================================
# LOGIQUE DE CONFLIT & CRUD RÉSERVATIONS
# ==========================================

def check_conflict(
    db: Session,
    salle_id: int,
    r_date: date,
    heure_debut: time,
    heure_fin: time,
    exclude_reservation_id: int = None
) -> bool:
    """
    Vérifie si une réservation chevauche une réservation existante pour la même salle le même jour.
    Deux créneaux [S1, E1] et [S2, E2] se chevauchent si S1 < E2 et S2 < E1.
    """
    query = db.query(models.Reservation).filter(
        models.Reservation.salle_id == salle_id,
        models.Reservation.date == r_date,
        models.Reservation.heure_debut < heure_fin,
        models.Reservation.heure_fin > heure_debut
    )
    if exclude_reservation_id is not None:
        query = query.filter(models.Reservation.id != exclude_reservation_id)
    
    return query.first() is not None


def get_reservation(db: Session, reservation_id: int):
    return db.query(models.Reservation).filter(models.Reservation.id == reservation_id).first()


def get_reservations(
    db: Session,
    salle_id: Optional[int] = None,
    r_date: Optional[date] = None,
    skip: int = 0,
    limit: int = 100
):
    query = db.query(models.Reservation)
    if salle_id is not None:
        query = query.filter(models.Reservation.salle_id == salle_id)
    if r_date is not None:
        query = query.filter(models.Reservation.date == r_date)
    return query.offset(skip).limit(limit).all()


def create_reservation(db: Session, reservation: schemas.ReservationCreate):
    # Vérification du conflit avant l'insertion
    if check_conflict(
        db,
        reservation.salle_id,
        reservation.date,
        reservation.heure_debut,
        reservation.heure_fin
    ):
        raise ValueError("Désolé, ce créneau est déjà pris pour cette salle.")
    
    db_reservation = models.Reservation(
        salle_id=reservation.salle_id,
        nom_reservant=reservation.nom_reservant,
        date=reservation.date,
        heure_debut=reservation.heure_debut,
        heure_fin=reservation.heure_fin
    )
    db.add(db_reservation)
    db.commit()
    db.refresh(db_reservation)
    return db_reservation


def update_reservation(
    db: Session,
    reservation_id: int,
    reservation_update: schemas.ReservationUpdate
):
    db_reservation = get_reservation(db, reservation_id)
    if not db_reservation:
        return None
    
    # Vérification du conflit en excluant la réservation actuelle
    if check_conflict(
        db,
        reservation_update.salle_id,
        reservation_update.date,
        reservation_update.heure_debut,
        reservation_update.heure_fin,
        exclude_reservation_id=reservation_id
    ):
        raise ValueError("Désolé, ce créneau est déjà pris pour cette salle.")
        
    db_reservation.salle_id = reservation_update.salle_id
    db_reservation.nom_reservant = reservation_update.nom_reservant
    db_reservation.date = reservation_update.date
    db_reservation.heure_debut = reservation_update.heure_debut
    db_reservation.heure_fin = reservation_update.heure_fin
    
    db.commit()
    db.refresh(db_reservation)
    return db_reservation


def delete_reservation(db: Session, reservation_id: int):
    db_reservation = get_reservation(db, reservation_id)
    if db_reservation:
        db.delete(db_reservation)
        db.commit()
        return True
    return False

