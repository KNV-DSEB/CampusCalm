from sqlalchemy import Column, Integer, String, DateTime, JSON, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime

from app.core.database import Base


class MoodEntry(Base):
    __tablename__ = "mood_entries"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    mood_level = Column(Integer, nullable=False)  # 1-5 scale
    mood_emoji = Column(String, default="😐")  # 😊 😌 😐 😔 😰
    note = Column(Text, nullable=True)
    factors = Column(JSON, default=list)  # ["sleep", "study", "social", "exercise", "eating"]
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="mood_entries")
