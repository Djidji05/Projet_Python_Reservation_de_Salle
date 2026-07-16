from sqlalchemy import Column, Integer, String, ForeignKey, Date, Time, JSON
from sqlalchemy.orm import relationship
from .database import Base

class Salle(Base):
    __tablename__ = "salles"

    id = Column(Integer, primary_key=True, index=True)
    nom = Column(String, unique=True, index=True, nullable=False)
    capacite = Column(Integer, nullable=False)
    equipements = Column(JSON, nullable=True)  # Stocke une liste d'équipements sous forme JSON (ex: ["Projecteur", "Tableau"])

    reservations = relationship("Reservation", back_populates="salle", cascade="all, delete-orphan")


class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True, index=True)
    salle_id = Column(Integer, ForeignKey("salles.id"), nullable=False)
    nom_reservant = Column(String, nullable=False)
    date = Column(Date, nullable=False)
    heure_debut = Column(Time, nullable=False)
    heure_fin = Column(Time, nullable=False)

    salle = relationship("Salle", back_populates="reservations")

