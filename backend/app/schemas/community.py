from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime


class PostCreate(BaseModel):
    content: str
    topic: Optional[str] = "general"


class PostResponse(BaseModel):
    id: int
    content: str
    topic: str
    anonymous_name: str
    reactions: Dict[str, int]
    created_at: datetime
    comment_count: int = 0
    
    class Config:
        from_attributes = True


class CommentCreate(BaseModel):
    content: str


class CommentResponse(BaseModel):
    id: int
    post_id: int
    content: str
    anonymous_name: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class ReactionUpdate(BaseModel):
    reaction_type: str  # "heart", "hug", "strong"
