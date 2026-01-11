from sqlalchemy import Column, Integer, String, DateTime, Text, JSON, Boolean
from datetime import datetime

from app.core.database import Base


class Content(Base):
    __tablename__ = "contents"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=False)  # meditation, breathing, grounding, journaling, cbt, sleep, focus
    content_type = Column(String, default="text")  # text, audio, interactive, video
    duration_minutes = Column(Integer, nullable=True)  # For audio/video content
    content_data = Column(JSON, default=dict)  # Flexible content storage
    thumbnail_url = Column(String, nullable=True)
    is_premium = Column(Boolean, default=False)
    order_index = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
