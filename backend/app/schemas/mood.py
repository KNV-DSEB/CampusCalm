from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime


class MoodCreate(BaseModel):
    mood_level: int  # 1-5
    mood_emoji: Optional[str] = "😐"
    note: Optional[str] = None
    factors: Optional[List[str]] = []


class MoodResponse(BaseModel):
    id: int
    user_id: int
    mood_level: int
    mood_emoji: str
    note: Optional[str]
    factors: List[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class MoodStats(BaseModel):
    average_mood: float
    total_entries: int
    mood_trend: str  # "improving", "stable", "declining"
    top_factors: List[str]
    weekly_moods: List[dict]
