from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.mood import MoodEntry
from app.schemas.mood import MoodCreate, MoodResponse, MoodStats

router = APIRouter(prefix="/mood", tags=["Mood Tracking"])


@router.post("/", response_model=MoodResponse)
async def create_mood_entry(
    mood_data: MoodCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Log a new mood entry."""
    mood_entry = MoodEntry(
        user_id=current_user.id,
        mood_level=mood_data.mood_level,
        mood_emoji=mood_data.mood_emoji,
        note=mood_data.note,
        factors=mood_data.factors
    )
    db.add(mood_entry)
    db.commit()
    db.refresh(mood_entry)
    return mood_entry


@router.get("/", response_model=List[MoodResponse])
async def get_mood_entries(
    days: int = 7,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get mood entries for the last N days."""
    since = datetime.utcnow() - timedelta(days=days)
    entries = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id,
        MoodEntry.created_at >= since
    ).order_by(MoodEntry.created_at.desc()).all()
    return entries


@router.get("/today", response_model=MoodResponse)
async def get_today_mood(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get today's mood entry if exists."""
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    entry = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id,
        MoodEntry.created_at >= today_start
    ).first()
    
    if not entry:
        raise HTTPException(status_code=404, detail="No mood entry for today")
    return entry


@router.get("/stats", response_model=MoodStats)
async def get_mood_stats(
    days: int = 30,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get mood statistics and insights."""
    since = datetime.utcnow() - timedelta(days=days)
    entries = db.query(MoodEntry).filter(
        MoodEntry.user_id == current_user.id,
        MoodEntry.created_at >= since
    ).order_by(MoodEntry.created_at).all()
    
    if not entries:
        return MoodStats(
            average_mood=0,
            total_entries=0,
            mood_trend="stable",
            top_factors=[],
            weekly_moods=[]
        )
    
    # Calculate average
    avg_mood = sum(e.mood_level for e in entries) / len(entries)
    
    # Calculate trend (compare last 7 days to previous 7)
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent = [e for e in entries if e.created_at >= week_ago]
    older = [e for e in entries if e.created_at < week_ago]
    
    if recent and older:
        recent_avg = sum(e.mood_level for e in recent) / len(recent)
        older_avg = sum(e.mood_level for e in older) / len(older)
        if recent_avg > older_avg + 0.3:
            trend = "improving"
        elif recent_avg < older_avg - 0.3:
            trend = "declining"
        else:
            trend = "stable"
    else:
        trend = "stable"
    
    # Get top factors
    factor_counts = {}
    for entry in entries:
        for factor in (entry.factors or []):
            factor_counts[factor] = factor_counts.get(factor, 0) + 1
    top_factors = sorted(factor_counts.keys(), key=lambda x: factor_counts[x], reverse=True)[:3]
    
    # Weekly moods (last 7 days)
    weekly = []
    for i in range(7):
        day = datetime.utcnow() - timedelta(days=6-i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        day_entries = [e for e in entries if day_start <= e.created_at < day_end]
        if day_entries:
            weekly.append({
                "date": day_start.strftime("%Y-%m-%d"),
                "mood": day_entries[0].mood_level,
                "emoji": day_entries[0].mood_emoji
            })
        else:
            weekly.append({
                "date": day_start.strftime("%Y-%m-%d"),
                "mood": None,
                "emoji": None
            })
    
    return MoodStats(
        average_mood=round(avg_mood, 2),
        total_entries=len(entries),
        mood_trend=trend,
        top_factors=top_factors,
        weekly_moods=weekly
    )
