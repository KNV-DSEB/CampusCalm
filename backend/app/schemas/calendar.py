from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class DeadlineCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: Optional[str] = "assignment"
    due_date: datetime
    reminder_at: Optional[datetime] = None
    priority: Optional[str] = "medium"


class DeadlineUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    due_date: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    priority: Optional[str] = None
    is_completed: Optional[bool] = None


class DeadlineResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str]
    category: str
    due_date: datetime
    reminder_at: Optional[datetime]
    is_completed: bool
    priority: str
    created_at: datetime
    
    class Config:
        from_attributes = True
