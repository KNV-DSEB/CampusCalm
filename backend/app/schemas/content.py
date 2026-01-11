from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime


class ContentResponse(BaseModel):
    id: int
    title: str
    description: Optional[str] = None
    category: str
    content_type: str
    duration_minutes: Optional[int] = None
    content_data: Dict[str, Any]
    thumbnail_url: Optional[str] = None
    is_premium: bool = False
    
    class Config:
        from_attributes = True


class ContentListResponse(BaseModel):
    category: str
    items: List[ContentResponse]
