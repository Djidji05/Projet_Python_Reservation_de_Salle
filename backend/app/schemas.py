from pydantic import BaseModel, ConfigDict, model_validator
from datetime import date, time
from typing import List, Optional

class SalleBase(BaseModel):
    nom: str
    capacite: int
    equipements: Optional[List[str]] = None

class SalleCreate(SalleBase):
    pass

class SalleUpdate(SalleBase):
    pass

class Salle(SalleBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class ReservationBase(BaseModel):
    salle_id: int
    nom_reservant: str
    date: date
    heure_debut: time
    heure_fin: time

class ReservationCreate(ReservationBase):
    @model_validator(mode="after")
    def validate_times(self) -> "ReservationCreate":
        if self.heure_fin <= self.heure_debut:
            raise ValueError("L'heure de fin doit être postérieure à l'heure de début.")
        return self

class ReservationUpdate(ReservationBase):
    @model_validator(mode="after")
    def validate_times(self) -> "ReservationUpdate":
        if self.heure_fin <= self.heure_debut:
            raise ValueError("L'heure de fin doit être postérieure à l'heure de début.")
        return self

class Reservation(ReservationBase):
    id: int
    salle: Optional[Salle] = None

    model_config = ConfigDict(from_attributes=True)

