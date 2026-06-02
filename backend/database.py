"""
MindCare AI - Database Models & Connection
SQLite database using SQLAlchemy ORM for sessions and assessments.
"""

from sqlalchemy import create_engine, Column, Integer, Text, Float, Boolean, DateTime
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime
import os

DATABASE_URL = "sqlite:///./mindcare.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Session(Base):
    """Tracks active screening chat sessions."""
    __tablename__ = "sessions"

    id = Column(Text, primary_key=True)
    language = Column(Text, default="en")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    location_name = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Assessment(Base):
    """Stores completed screening assessments with scores and AI summaries."""
    __tablename__ = "assessments"

    id = Column(Integer, primary_key=True, autoincrement=True)
    session_id = Column(Text, nullable=False)
    answers = Column(Text, nullable=False)  # JSON string of question-response pairs
    depression_score = Column(Integer, default=0)
    anxiety_score = Column(Integer, default=0)
    depression_risk = Column(Text, default="Low")
    anxiety_risk = Column(Text, default="Low")
    overall_risk = Column(Text, default="Low")
    ai_summary = Column(Text, nullable=True)
    emergency_triggered = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


def init_db():
    """Create all database tables if they don't exist."""
    Base.metadata.create_all(bind=engine)


def get_db():
    """Dependency for FastAPI to get a database session."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
