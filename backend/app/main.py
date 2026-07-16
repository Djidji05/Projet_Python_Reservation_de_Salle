from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import date
from typing import List, Optional

from . import crud, models, schemas
from .database import engine, get_db

# Création automatique des tables de la base de données
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="API de Gestion des Salles et Réservations")

# Configuration du CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # À restreindre en production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Bienvenue sur l'API de Gestion des Salles et Réservations"}


# ==========================================
# ENDPOINTS SALLES
# ==========================================

@app.get("/salles", response_model=List[schemas.Salle])
def read_salles(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.get_salles(db, skip=skip, limit=limit)


@app.post("/salles", response_model=schemas.Salle, status_code=201)
def create_salle(salle: schemas.SalleCreate, db: Session = Depends(get_db)):
    db_salle = crud.get_salle_by_name(db, nom=salle.nom)
    if db_salle:
        raise HTTPException(status_code=400, detail="Une salle avec ce nom existe déjà.")
    return crud.create_salle(db=db, salle=salle)


@app.get("/salles/{id}", response_model=schemas.Salle)
def read_salle(id: int, db: Session = Depends(get_db)):
    db_salle = crud.get_salle(db, salle_id=id)
    if db_salle is None:
        raise HTTPException(status_code=404, detail="Salle non trouvée.")
    return db_salle


@app.put("/salles/{id}", response_model=schemas.Salle)
def update_salle(id: int, salle: schemas.SalleUpdate, db: Session = Depends(get_db)):
    # Vérifier que le nouveau nom n'est pas déjà pris par une AUTRE salle
    db_salle_by_name = crud.get_salle_by_name(db, nom=salle.nom)
    if db_salle_by_name and db_salle_by_name.id != id:
        raise HTTPException(status_code=400, detail="Une autre salle porte déjà ce nom.")
        
    db_salle = crud.update_salle(db, salle_id=id, salle_update=salle)
    if db_salle is None:
        raise HTTPException(status_code=404, detail="Salle non trouvée.")
    return db_salle


@app.delete("/salles/{id}", status_code=204)
def delete_salle(id: int, db: Session = Depends(get_db)):
    success = crud.delete_salle(db, salle_id=id)
    if not success:
        raise HTTPException(status_code=404, detail="Salle non trouvée.")
    return


# ==========================================
# ENDPOINTS RÉSERVATIONS
# ==========================================

@app.get("/reservations", response_model=List[schemas.Reservation])
def read_reservations(
    salle_id: Optional[int] = Query(None, description="Filtrer par ID de salle"),
    date: Optional[date] = Query(None, description="Filtrer par date (YYYY-MM-DD)"),
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    return crud.get_reservations(db, salle_id=salle_id, r_date=date, skip=skip, limit=limit)


@app.post("/reservations", response_model=schemas.Reservation, status_code=201)
def create_reservation(reservation: schemas.ReservationCreate, db: Session = Depends(get_db)):
    # Vérifier que la salle existe
    db_salle = crud.get_salle(db, salle_id=reservation.salle_id)
    if not db_salle:
        raise HTTPException(status_code=404, detail="La salle spécifiée n'existe pas.")
    
    try:
        return crud.create_reservation(db=db, reservation=reservation)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.put("/reservations/{id}", response_model=schemas.Reservation)
def update_reservation(
    id: int,
    reservation: schemas.ReservationUpdate,
    db: Session = Depends(get_db)
):
    # Vérifier que la salle cible existe
    db_salle = crud.get_salle(db, salle_id=reservation.salle_id)
    if not db_salle:
        raise HTTPException(status_code=404, detail="La salle spécifiée n'existe pas.")
        
    try:
        db_res = crud.update_reservation(db=db, reservation_id=id, reservation_update=reservation)
        if db_res is None:
            raise HTTPException(status_code=404, detail="Réservation non trouvée.")
        return db_res
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@app.delete("/reservations/{id}", status_code=204)
def delete_reservation(id: int, db: Session = Depends(get_db)):
    success = crud.delete_reservation(db, reservation_id=id)
    if not success:
        raise HTTPException(status_code=404, detail="Réservation non trouvée.")
    return

