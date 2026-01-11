from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# Auth Schemas
class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOnboarding(BaseModel):
    name: Optional[str] = None
    school: Optional[str] = None
    year: Optional[str] = None
    challenges: Optional[List[str]] = []
    goals: Optional[List[str]] = []


class UserProfile(BaseModel):
    id: int
    email: str
    name: Optional[str]
    school: Optional[str]
    year: Optional[str]
    challenges: List[str]
    goals: List[str]
    avatar_emoji: str
    is_premium: bool
    onboarding_completed: bool
    created_at: datetime
    
    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    name: Optional[str] = None
    school: Optional[str] = None
    year: Optional[str] = None
    challenges: Optional[List[str]] = None
    goals: Optional[List[str]] = None
    avatar_emoji: Optional[str] = None
