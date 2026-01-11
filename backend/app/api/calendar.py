from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.calendar import Deadline
from app.schemas.calendar import DeadlineCreate, DeadlineUpdate, DeadlineResponse

router = APIRouter(prefix="/calendar", tags=["Academic Calendar"])


@router.post("/deadlines", response_model=DeadlineResponse)
async def create_deadline(
    deadline_data: DeadlineCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new deadline."""
    deadline = Deadline(
        user_id=current_user.id,
        title=deadline_data.title,
        description=deadline_data.description,
        category=deadline_data.category,
        due_date=deadline_data.due_date,
        reminder_at=deadline_data.reminder_at,
        priority=deadline_data.priority
    )
    db.add(deadline)
    db.commit()
    db.refresh(deadline)
    return deadline


@router.get("/deadlines", response_model=List[DeadlineResponse])
async def get_deadlines(
    days_ahead: int = 30,
    include_completed: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get upcoming deadlines."""
    query = db.query(Deadline).filter(
        Deadline.user_id == current_user.id,
        Deadline.due_date <= datetime.utcnow() + timedelta(days=days_ahead)
    )
    
    if not include_completed:
        query = query.filter(Deadline.is_completed == False)
    
    deadlines = query.order_by(Deadline.due_date).all()
    return deadlines


@router.get("/deadlines/upcoming")
async def get_upcoming_deadlines(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get upcoming deadlines with stress prediction."""
    now = datetime.utcnow()
    week_ahead = now + timedelta(days=7)
    
    upcoming = db.query(Deadline).filter(
        Deadline.user_id == current_user.id,
        Deadline.is_completed == False,
        Deadline.due_date <= week_ahead,
        Deadline.due_date >= now
    ).order_by(Deadline.due_date).all()
    
    # Calculate stress level based on deadline density
    stress_level = "normal"
    if len(upcoming) >= 5:
        stress_level = "high"
    elif len(upcoming) >= 3:
        stress_level = "moderate"
    
    # Generate AI suggestion
    suggestions = []
    if stress_level == "high":
        suggestions.append("⚠️ Tuần này có nhiều deadline. Hãy chia nhỏ tasks và bắt đầu sớm!")
    elif stress_level == "moderate":
        suggestions.append("💡 Có một vài deadline sắp tới. Lên kế hoạch để chủ động nhé!")
    
    if upcoming:
        first_deadline = upcoming[0]
        days_until = (first_deadline.due_date - now).days
        if days_until <= 1:
            suggestions.append(f"🔥 {first_deadline.title} sẽ deadline trong {days_until} ngày!")
    
    return {
        "deadlines": [DeadlineResponse.model_validate(d) for d in upcoming],
        "stress_level": stress_level,
        "count": len(upcoming),
        "suggestions": suggestions
    }


@router.get("/deadlines/{deadline_id}", response_model=DeadlineResponse)
async def get_deadline(
    deadline_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific deadline."""
    deadline = db.query(Deadline).filter(
        Deadline.id == deadline_id,
        Deadline.user_id == current_user.id
    ).first()
    
    if not deadline:
        raise HTTPException(status_code=404, detail="Deadline not found")
    
    return deadline


@router.put("/deadlines/{deadline_id}", response_model=DeadlineResponse)
async def update_deadline(
    deadline_id: int,
    update_data: DeadlineUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a deadline."""
    deadline = db.query(Deadline).filter(
        Deadline.id == deadline_id,
        Deadline.user_id == current_user.id
    ).first()
    
    if not deadline:
        raise HTTPException(status_code=404, detail="Deadline not found")
    
    update_dict = update_data.model_dump(exclude_unset=True)
    for field, value in update_dict.items():
        setattr(deadline, field, value)
    
    db.commit()
    db.refresh(deadline)
    return deadline


@router.delete("/deadlines/{deadline_id}")
async def delete_deadline(
    deadline_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a deadline."""
    deadline = db.query(Deadline).filter(
        Deadline.id == deadline_id,
        Deadline.user_id == current_user.id
    ).first()
    
    if not deadline:
        raise HTTPException(status_code=404, detail="Deadline not found")
    
    db.delete(deadline)
    db.commit()
    
    return {"message": "Deadline deleted"}


@router.post("/deadlines/{deadline_id}/complete")
async def mark_deadline_complete(
    deadline_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a deadline as complete."""
    deadline = db.query(Deadline).filter(
        Deadline.id == deadline_id,
        Deadline.user_id == current_user.id
    ).first()
    
    if not deadline:
        raise HTTPException(status_code=404, detail="Deadline not found")
    
    deadline.is_completed = True
    db.commit()
    
    return {"message": "Deadline marked as complete! 🎉"}
