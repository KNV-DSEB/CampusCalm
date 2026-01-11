from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime


class MessageCreate(BaseModel):
    content: str
    extra_data: Optional[Dict[str, Any]] = {}


class MessageResponse(BaseModel):
    id: int
    conversation_id: int
    role: str
    content: str
    extra_data: Dict[str, Any]
    created_at: datetime
    
    class Config:
        from_attributes = True


class ConversationCreate(BaseModel):
    type: Optional[str] = "free_chat"
    title: Optional[str] = "New Conversation"


class ConversationResponse(BaseModel):
    id: int
    user_id: int
    type: str
    title: str
    created_at: datetime
    messages: List[MessageResponse] = []
    
    class Config:
        from_attributes = True


class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None


class ChatResponse(BaseModel):
    conversation_id: int
    message: MessageResponse
    ai_response: MessageResponse
    is_crisis: bool = False
    crisis_type: Optional[str] = None
    quick_replies: Optional[List[str]] = None
