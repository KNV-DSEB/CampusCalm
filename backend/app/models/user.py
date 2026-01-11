from sqlalchemy import Column, Integer, String, DateTime, JSON, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=True)
    school = Column(String, nullable=True)
    year = Column(String, nullable=True)  # "1", "2", "3", "4", "graduate"
    challenges = Column(JSON, default=list)  # ["study", "deadline", "exam", etc.]
    goals = Column(JSON, default=list)
    avatar_emoji = Column(String, default="🌸")
    is_premium = Column(Boolean, default=False)
    onboarding_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    mood_entries = relationship("MoodEntry", back_populates="user")
    conversations = relationship("Conversation", back_populates="user")
    posts = relationship("CommunityPost", back_populates="user")
    deadlines = relationship("Deadline", back_populates="user")
